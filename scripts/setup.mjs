#!/usr/bin/env node
// One-command setup: deps, .env files, MySQL, migrations, seed.
// Run with `pnpm run setup`, ./scripts/setup.sh (Mac/Linux) or .\scripts\setup.ps1 (Windows).
// Safe to run again at any time: it never overwrites an existing .env.
//
// Uses only Node built-ins, because it runs before `pnpm install`.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { connect } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const isWin = process.platform === "win32";

const c = (code) => (s) => (process.stdout.isTTY ? `\x1b[${code}m${s}\x1b[0m` : s);
const bold = c("1");
const green = c("32");
const yellow = c("33");
const red = c("31");

const step = (msg) => console.log(`\n${bold("==>")} ${msg}`);
const ok = (msg) => console.log(`    ${green("ok")}  ${msg}`);
const warn = (msg) => console.log(`    ${yellow("!!")}  ${msg}`);
function fail(msg, fix) {
  console.error(`\n${red(bold("Setup stopped:"))} ${msg}`);
  if (fix) console.error(`${bold("Fix:")} ${fix}`);
  process.exit(1);
}

function run(cmd, args, { allowFail = false, quiet = false } = {}) {
  const res = spawnSync(cmd, args, {
    cwd: root,
    stdio: quiet ? "pipe" : "inherit",
    shell: isWin, // needed on Windows to find .cmd shims (pnpm, corepack)
    encoding: "utf8",
  });
  if (res.status !== 0 && !allowFail) {
    fail(`"${cmd} ${args.join(" ")}" failed (exit ${res.status ?? res.error?.message}).`);
  }
  return res;
}

// In a dev container / Codespace / CI, MySQL is a sibling service, not something we start.
const inContainer = Boolean(
  process.env.KL_SKIP_DOCKER ||
  process.env.CODESPACES ||
  process.env.REMOTE_CONTAINERS ||
  process.env.CI,
);

// ---------- 1. Node version ----------
step("Checking Node.js");
{
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 20 || (major === 20 && minor < 12)) {
    fail(
      `Node ${process.versions.node} is too old. KampungLink needs Node 20.12 or newer (20 LTS recommended).`,
      "Install Node 20 LTS from https://nodejs.org (or `nvm install 20` / `fnm use`; the repo has an .nvmrc).",
    );
  }
  if (major !== 20) {
    warn(
      `Node ${process.versions.node} works, but the team and CI use Node 20. Use 20 if you hit odd errors.`,
    );
  } else ok(`Node ${process.versions.node}`);
}

// ---------- 2. pnpm ----------
step("Checking pnpm");
const pnpmVersion = JSON.parse(
  readFileSync(join(root, "package.json"), "utf8"),
).packageManager.split("@")[1];
let pnpm = ["pnpm"];
if (run("pnpm", ["--version"], { allowFail: true, quiet: true }).status !== 0) {
  // corepack ships with Node and runs the exact pnpm version pinned in package.json.
  if (run("corepack", ["pnpm", "--version"], { allowFail: true, quiet: true }).status === 0) {
    pnpm = ["corepack", "pnpm"];
    warn(`pnpm is not on your PATH, so using "corepack pnpm". To fix permanently: corepack enable`);
    warn(`(on Windows run that in an Administrator terminal, or: npm i -g pnpm@${pnpmVersion})`);
  } else {
    fail("pnpm is not installed.", `Run: corepack enable   (or: npm i -g pnpm@${pnpmVersion})`);
  }
} else ok("pnpm found");
const runPnpm = (args, opts) => run(pnpm[0], [...pnpm.slice(1), ...args], opts);

// ---------- 3. Dependencies ----------
step("Installing dependencies (pnpm install)");
runPnpm(["install", "--frozen-lockfile"]);
ok("dependencies installed");

// ---------- 4. .env files ----------
step("Creating .env files from .env.example (existing ones are kept)");
for (const dir of [".", "api", "web"]) {
  const example = join(root, dir, ".env.example");
  const target = join(root, dir, ".env");
  if (!existsSync(example)) continue;
  if (existsSync(target)) {
    ok(`${join(dir, ".env")} already exists, left as is`);
    continue;
  }
  copyFileSync(example, target);
  ok(`created ${join(dir, ".env")}`);

  // In a Codespace the browser cannot reach "localhost:8787"; point it at the forwarded port instead.
  if (dir === "web" && process.env.CODESPACE_NAME) {
    const domain = process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN ?? "app.github.dev";
    const url = `https://${process.env.CODESPACE_NAME}-8787.${domain}`;
    const text = readFileSync(target, "utf8").replace(
      /^NEXT_PUBLIC_API_URL=.*$/m,
      `NEXT_PUBLIC_API_URL=${url}`,
    );
    writeFileSync(target, text);
    ok(`web/.env NEXT_PUBLIC_API_URL set to ${url} (Codespaces)`);
  }
}

// ---------- 5. MySQL ----------
function readEnvVar(file, name) {
  if (!existsSync(file)) return undefined;
  const line = readFileSync(file, "utf8")
    .split(/\r?\n/)
    .find((l) => l.startsWith(`${name}=`));
  return line?.slice(name.length + 1).trim();
}
const dbUrl = new URL(
  process.env.DATABASE_URL ??
    readEnvVar(join(root, "api", ".env"), "DATABASE_URL") ??
    "mysql://kl:kl@localhost:3306/kampunglink",
);

if (inContainer) {
  step("MySQL is provided by the dev container / CI, not starting Docker");
} else {
  step("Starting MySQL in Docker");
  if (run("docker", ["--version"], { allowFail: true, quiet: true }).status !== 0) {
    fail(
      "Docker is not installed.",
      "Install Docker Desktop (https://www.docker.com/products/docker-desktop/), start it, then run setup again.\n" +
        "     No Docker? Open the repo in GitHub Codespaces instead (Code > Codespaces > Create).",
    );
  }
  if (run("docker", ["info"], { allowFail: true, quiet: true }).status !== 0) {
    fail(
      "Docker is installed but not running.",
      "Start Docker Desktop, wait until it says 'Engine running', then run setup again.",
    );
  }
  const up = run("docker", ["compose", "up", "-d", "--wait", "mysql"], { allowFail: true });
  if (up.status !== 0) {
    fail(
      "Could not start the MySQL container.",
      "If the error mentions port 3306, another MySQL is using it. Set MYSQL_PORT=3307 in .env\n" +
        "     and use the same port in DATABASE_URL in api/.env, then run setup again.",
    );
  }
  ok("MySQL container is healthy");
}

step(`Waiting for MySQL at ${dbUrl.hostname}:${dbUrl.port || 3306}`);
{
  const port = Number(dbUrl.port || 3306);
  const deadline = Date.now() + 120_000;
  const tryOnce = () =>
    new Promise((resolve) => {
      const sock = connect({ host: dbUrl.hostname, port, timeout: 2000 });
      sock.once("connect", () => (sock.destroy(), resolve(true)));
      sock.once("error", () => resolve(false));
      sock.once("timeout", () => (sock.destroy(), resolve(false)));
    });
  while (!(await tryOnce())) {
    if (Date.now() > deadline) {
      fail(
        `MySQL did not answer on ${dbUrl.hostname}:${port} within 2 minutes.`,
        "Check `docker compose ps` and `docker compose logs mysql`, and that DATABASE_URL in api/.env matches.",
      );
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  ok("MySQL is accepting connections");
}

// ---------- 6. Migrations ----------
step("Running database migrations");
runPnpm(["--filter", "api", "db:migrate"]);
ok("migrations applied");

// ---------- 7. Seed ----------
step("Seeding synthetic data");
const apiPkg = JSON.parse(readFileSync(join(root, "api", "package.json"), "utf8"));
if (apiPkg.scripts?.["db:seed"]) {
  runPnpm(["--filter", "api", "db:seed"]);
  ok("seed data loaded (SYN-S-0001 is Ah Ma Tan)");
} else {
  warn(
    "No seed script yet (api: db:seed, Area D). The database is empty until the seed prompt lands.",
  );
}

console.log(`
${green(bold("Setup complete."))}

  Start everything:  pnpm dev
  Web app:           http://localhost:3000
  API docs:          http://localhost:8787/docs

  After pulling a [schema] PR:  pnpm db:reset
`);
