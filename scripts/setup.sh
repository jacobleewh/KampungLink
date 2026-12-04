#!/usr/bin/env bash
# KampungLink one-command setup for Mac/Linux (and Codespaces).
# Usage: ./scripts/setup.sh   (or: pnpm run setup)
set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v node >/dev/null 2>&1; then
  echo "Setup stopped: Node.js is not installed." >&2
  echo "Fix: install Node 20 LTS from https://nodejs.org (or: nvm install 20), then run this again." >&2
  exit 1
fi

exec node scripts/setup.mjs "$@"
