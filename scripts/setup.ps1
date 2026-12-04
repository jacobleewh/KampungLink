# KampungLink one-command setup for Windows.
# Usage (PowerShell, from the repo folder):  .\scripts\setup.ps1   (or: pnpm run setup)
# If scripts are blocked, run once:  Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "Setup stopped: Node.js is not installed." -ForegroundColor Red
  Write-Host "Fix: install Node 20 LTS from https://nodejs.org (or: winget install OpenJS.NodeJS.LTS), then open a new terminal and run this again."
  exit 1
}

node scripts/setup.mjs @args
exit $LASTEXITCODE
