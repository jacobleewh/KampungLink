## Prompt

<!-- Which prompt is this? e.g. P05 intake, T1 team setup. One prompt per PR. -->

Prompt:

## What changed

<!-- 1-3 bullets. -->

-

## Check I ran

<!-- Paste the prompt's "Check" and what you saw. Commands + result. -->

```
pnpm lint && pnpm typecheck && pnpm test
```

## Checklist

- [ ] Schema changed? If yes: migration generated in this PR, no old migration edited, and the PR title starts with `[schema]`
- [ ] No secrets: no keys, passwords or `.env` files committed; `.env.example` updated for any new variable
- [ ] Only synthetic data (ids start with `SYN-`, no real names / NRICs / phone numbers)
- [ ] Every new AI call works with `AI_MODE=mock`
- [ ] Only touched my own area, or the prompt said to touch another one
