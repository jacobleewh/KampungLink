# Contributing to KampungLink

Four people, four areas (see `CLAUDE.md`):

| Area                 | Owns                                                                      | Owner       |
| -------------------- | ------------------------------------------------------------------------- | ----------- |
| A front end          | `web/`                                                                    | @as0yirs12  |
| B back end and cloud | `api/src/db`, `infra/`, deploy, `.github/`, `packages/shared`, root files | @jacobleewh |
| C AI agent           | `api/src/ai`, `api/src/agent`, `api/src/pipeline`                         | @Jer4ld     |
| D data and seed      | `api/scripts/seed`, `api/data`                                            | @farhan0148 |

Only touch another area when the prompt says so.

## First time

```bash
git clone <repo-url> && cd KampungLink
pnpm run setup        # deps, .env files, MySQL in Docker, migrations, seed
pnpm dev              # web on :3000, api on :8787 (Swagger UI at /docs)
```

Use `pnpm run setup`, not `pnpm setup` (that is a built-in pnpm command). No pnpm yet? Run `./scripts/setup.sh` (Mac/Linux) or `.\scripts\setup.ps1` (Windows) instead. No Docker or a slow laptop? Open the repo in **GitHub Codespaces** (Code > Codespaces > Create). The dev container runs setup for you. In Codespaces, open the **Ports** tab and set port 8787 to **Public**, or the web app cannot reach the API.

Secrets (Model Studio key, RDS passwords, DirectMail SMTP) live in the team Bitwarden vault. `api/.env.example` names the vault item for each one. Everything runs without them because `AI_MODE=mock` is the default. Never paste secrets into WhatsApp/Telegram, and never commit a `.env`.

## Branches: one prompt per PR

- Branch from an up-to-date `main`, one branch per prompt: `feat/p05-intake`, `feat/p12-chaser`, `fix/p05-voice-upload`, `chore/t1-team-setup`.
- Format: `<type>/p<NN>-<short-name>`, where type is `feat`, `fix` or `chore`.
- One prompt per PR. If you find an unrelated bug, open a separate branch.
- Never push to `main`. It is protected: a PR, green CI and 1 approval are required.

```bash
git switch main && git pull
git switch -c feat/p05-intake
# ...work, commit (the pre-commit hook formats and lints staged files)...
git push -u origin feat/p05-intake
gh pr create --fill        # or open the PR on github.com
```

## Before you open a PR

```bash
pnpm lint && pnpm typecheck && pnpm test
```

CI runs the same steps plus migrations from scratch and the seed on a clean MySQL, all with `AI_MODE=mock`. Fill in the PR template: which prompt, the check you ran, schema changed y/n, no secrets.

## Asking for review

- CODEOWNERS adds the owner of each folder you touched automatically. If nobody was added, request the person whose area the prompt belongs to.
- Post the PR link in the team chat with one line: prompt, what to look at, how to test (e.g. "try `POST /signals` in /docs").
- Reviewers: pull the branch, run the prompt's **Check**, then approve or leave specific comments. Aim to review within half a day.

## Merging

- **Squash and merge** only, so each prompt is one commit on `main`. Keep the PR title as the commit title, e.g. `P05 multi-channel intake` or `[schema] P07 add dispatch table`.
- Delete the branch after merging.

## Schema changes

- Edit `api/src/db/schema.ts`, then `pnpm db:generate` and commit the new migration **in the same PR**.
- Never edit or delete an old migration. Make a new one.
- Prefix the PR title with `[schema]`.

### After pulling a `[schema]` PR

```bash
git pull
pnpm install
pnpm db:reset      # drops all local tables, re-runs every migration, re-seeds
```

`db:reset` only runs against a local database (localhost / dev container / CI). It refuses to run against RDS.

## Seeds

Seeds are deterministic. Every teammate's database has the same ids (`SYN-S-0001` is always Ah Ma Tan), so bug reports can name exact records: "SYN-S-0001's case shows VISIT_TODAY but no task".
