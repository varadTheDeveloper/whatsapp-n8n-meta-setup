# CLAUDE.md

Read `AGENTS.md` first: its safety rules apply to all work here (no secrets, no real IDs in this public repo,
back up before changing a live workflow, test on a copy, get the owner's OK before publishing).

## Current project: Vulturus (WhatsApp real-estate bot for Pune, n8n + Gupshup)

- **Live version:** `workflows/vulturus/v4/` — architecture, node map, data tables, deploy steps in its `README.md`.
- **Next version (in progress):** `workflows/vulturus/v5-rent-wip/` — rent support, buy/rent buttons, faster replies.
  The to-do list is in `workflows/vulturus/v5-rent-wip/STATUS.md`. Start there.
- Older material: `workflows/vulturus/*.json` (v1/v2 exports), `docs/11`–`16`, `sessions/`.

## Working on the Brain

- Edit `src/head.js`, `src/templates.js`, `src/tail.js`; never edit a built `brain.js` by hand.
- Build + test from `workflows/vulturus/v4`:
  ```bash
  node build.js                       # v4 → code/brain.js
  node test/run.js
  node build.js ../v5-rent-wip        # v5 → v5-rent-wip/brain.js
  BRAIN=../v5-rent-wip/brain.js node ../v5-rent-wip/test-rent.js
  ```
- n8n Code nodes run the file as a function body with `$` / `$input`; `test/harness.js` mocks those.
  Inside `.map()` callbacks, don't name a local `_` (the Brain uses `_`-style helpers in minified form).
- Replies exist in 4 languages (en, hi, mr, hinglish). Change all four together.
- Never show listing IDs to customers. Never let the AI promise prices, confirm bookings, or invent facts.

## Things only the owner can do / give

- n8n instance URL, workflow / data table / sheet IDs, calendar, phone numbers: not in this repo — ask.
- Logging in to n8n, Gupshup, Google: the owner signs in; never type passwords or API keys.
- Publishing a workflow, changing the Google Form, deleting calendar events or data: ask first.
