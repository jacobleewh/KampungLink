# KampungLink — project context

KampungLink is an AI care coordinator for seniors living alone in Singapore, built for the NYP x Alibaba Cloud Hackathon. It collects early warning signals (neighbour voice notes in any language incl. Hokkien/Cantonese, missed check-ins, volunteer notes, utility cut-offs), links reports about the same senior into one case, rates urgency with a confidence % and reasons, routes tasks only to organisations that serve that senior's postal area and offer that service, and chases anyone who has not acknowledged a task. Seniors never install anything: big help button, daily "I'm OK", voice note, or phone call.

## Stack

- Monorepo with pnpm workspaces: web/ (Next.js 15 App Router + Tailwind + TypeScript), api/ (Node 20 + Hono + TypeScript), packages/shared/ (types, zod schemas, constants).
- Database: MySQL 8 via Drizzle ORM. Local: docker-compose. Production: ApsaraDB RDS for MySQL. Embeddings stored as JSON columns and compared in code (candidates always filtered to one postal area first).
- AI: Alibaba Cloud Model Studio (Qwen), OpenAI-compatible endpoint https://dashscope-intl.aliyuncs.com/compatible-mode/v1, key in env DASHSCOPE_API_KEY. Models: qwen-plus (reasoning, tool calls, JSON output), Qwen3-ASR (speech to text, incl. Hokkien/Cantonese), qwen-mt (translation), Qwen3-TTS (read aloud), text-embedding-v4. Model IDs live in one config file, never hard-coded elsewhere.
- Cloud (Singapore region ap-southeast-1 only): Function Compute (api + timer triggers), RDS, OSS (voice files), Simple Application Server (web), DirectMail (emails), SMS, Simple Log Service (audit), Content Moderation.

## Core journey (must work live)

signal in -> person matched -> case merged -> urgency rated -> coordinator approves -> tasks split and routed -> acknowledged -> resolved. Unacknowledged "Visit today" tasks escalate after 2 hours.

## Minimum features

M1 multi-channel intake (web form, voice upload, missed check-in event, family call log) into one signals table.
M2 person matching (name, block+unit, phone, embedding similarity): >=0.90 auto-link, 0.60-0.90 human review, <0.60 new person.
M3 urgency: WATCH | CALL | VISIT_TODAY | EMERGENCY, with confidence 0-100 and reasons that cite signal ids.
M4 eligibility routing: pathway (call, home visit, emergency) + only organisations whose service area covers the postal code AND have the capability.
M5 one case -> many tasks, each with an owner and status; case shows overall progress.
M6 task status SENT -> ACKNOWLEDGED -> IN_PROGRESS -> RESOLVED, with automatic escalation.

## Standouts

S1 speak-any-language voice intake. S2 "Why this rating?" timeline with personal baseline. S3 chaser agent: partner -> backup partner -> AAC supervisor -> family. S4 Kaypoh neighbour dispatch: nearest vetted volunteer asked "Can you knock by 6pm?".

## Rules you must always follow

- Human in the loop: the AI suggests, a coordinator approves. Nothing reaches a partner before approval. Calling 995 is always a human action (offer a one-tap tel: link only).
- Never merge two people silently. Any match below 0.90 goes to a human.
- Any signal tagged possible emergency goes to a human regardless of confidence.
- Every AI decision and human override is written to the audit_log table (and later SLS).
- Only synthetic data. All synthetic ids start with SYN-. Never real names, NRICs or phone numbers.
- Secrets only in .env files (never commit them; keep .env.example updated).
- Every AI call has a MOCK mode (env AI_MODE=mock) returning realistic fixed output, so the app runs without credits.
- Accessibility: text-size presets Large/Extra large/Huge (default Extra large for seniors), body text >= 20px, tap targets >= 60px, icons always with words, urgency never by colour alone, WCAG AA contrast. One action per screen for seniors.
- Look: warm cream background (#FFF8EC), deep teal actions (#0F5E5C), fonts Atkinson Hyperlegible / Lexend plus Noto Sans SC and Noto Sans Tamil. Plain words: "Someone will visit you today", never "Case escalated".
- Languages: English, Mandarin, Malay, Tamil, plus spoken Hokkien and Cantonese.

## Team rules (group project, 4 people)

- Areas and owners (GitHub usernames): A front end (web/) = as0yirs12; B back end and cloud (api/src/db, infra, deploy, .github/, packages/shared, root files) = jacobleewh; C AI agent (api/src/ai, api/src/agent, api/src/pipeline) = Jer4ld; D data and seed (api/scripts/seed, api/data) = farhan0148. Only touch another area when the task says so.
- Shared contracts live in packages/shared (zod schemas + TypeScript types). The api validates with them and web imports them, so a mismatch breaks the build, not the demo.
- Use @hono/zod-openapi so every api route shows up in Swagger UI at /docs. Teammates test routes there instead of asking.
- Schema changes: edit api/src/db/schema.ts and generate a migration in the same PR. Never edit an old migration. Prefix the PR title with [schema] so everyone runs pnpm db:reset after pulling.
- Seeds are deterministic: every teammate's database has the same ids (SYN-S-0001 is always Ah Ma Tan), so bug reports can name exact records.
- Env vars are validated at startup with zod (api/src/env.ts, web/lib/env.ts). A missing var prints its name and where to get it.
- Branch per prompt (feat/p05-intake), PR into main, CI must pass. Never push to main directly.

## Working style

- Small steps. After each task, list the files changed and the exact command to test it.
- Write a test for every pure function in api/src/lib (vitest).
- Ask before adding a new dependency that is not in this file.
