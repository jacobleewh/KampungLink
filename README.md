# KampungLink

AI care coordinator for seniors living alone in Singapore. It links early warning signals into one case, rates urgency, and routes tasks to the right local organisation. A human approves every step. NYP x Alibaba Cloud Hackathon.

## Quick start

1. `git clone <repo-url> && cd KampungLink` (needs Node 20, Docker Desktop running, `corepack enable`, or just open it in GitHub Codespaces)
2. `pnpm run setup` installs deps, creates `.env` files, starts MySQL, migrates and seeds (Windows without pnpm: `.\scripts\setup.ps1`)
3. `pnpm dev`
4. Open http://localhost:3000 (app) and http://localhost:8787/docs (API docs)
5. Runs fully offline with `AI_MODE=mock`. See [CONTRIBUTING.md](CONTRIBUTING.md) for branches, PRs and `pnpm db:reset`.
