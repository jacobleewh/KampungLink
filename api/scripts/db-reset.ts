// pnpm db:reset — wipe the LOCAL database, re-run every migration from scratch, then seed.
// Run this after pulling a [schema] PR. Refuses to touch anything but a local/dev-container/CI MySQL.
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import mysql from "mysql2/promise";
import { DEFAULT_DATABASE_URL } from "../src/db/client.js";

if (existsSync(".env")) process.loadEnvFile(".env");

const url = new URL(process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL);
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "mysql"]);

if (!LOCAL_HOSTS.has(url.hostname) && !process.argv.includes("--i-know-this-is-not-local")) {
  console.error(
    `Refusing to reset ${url.hostname}: db:reset only runs against a local database.\n` +
      `Check DATABASE_URL in api/.env.`,
  );
  process.exit(1);
}

const dbName = url.pathname.replace(/^\//, "");
const conn = await mysql.createConnection({ uri: url.toString() });
try {
  // Drop every table (incl. drizzle's migration journal) instead of the database itself,
  // so the app user only needs privileges inside its own database.
  const [rows] = await conn.query<mysql.RowDataPacket[]>(
    "SELECT table_name AS name FROM information_schema.tables WHERE table_schema = ?",
    [dbName],
  );
  await conn.query("SET FOREIGN_KEY_CHECKS = 0");
  for (const { name } of rows) await conn.query(`DROP TABLE IF EXISTS \`${name}\``);
  await conn.query("SET FOREIGN_KEY_CHECKS = 1");
  console.log(`Dropped ${rows.length} table(s) in ${dbName}.`);
} finally {
  await conn.end();
}

// Re-use the pnpm that launched us (works even when pnpm is only available via corepack).
const pnpm = process.env.npm_execpath
  ? `"${process.execPath}" "${process.env.npm_execpath}"`
  : "pnpm";
const sh = (args: string) => execSync(`${pnpm} ${args}`, { stdio: "inherit" });
sh("run db:migrate");
sh("run --if-present db:seed");
console.log("Database reset: migrations applied from scratch, then seeded (if a seed exists yet).");
