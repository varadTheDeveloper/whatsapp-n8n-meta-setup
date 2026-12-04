# CLAUDE.md

Read `AGENTS.md` first: its safety rules apply to all work here (no secrets, no real IDs in this public repo,
back up before changing a live workflow, test on a copy, get the owner's OK before publishing).

## Current project: Vulturus (WhatsApp real-estate bot for Pune, n8n + Gupshup)

- **Live version: `workflows/vulturus/v5/`** — start with its `README.md` (architecture, broker commands, open items).
  Both live workflows are there as templates (`templates/`), with all code (`code/`), prompts, schemas of
  every sheet / form / data table, and tools to render them for import or refresh them from n8n.
- **Rebuilding on a new n8n, or repairing:** follow `workflows/vulturus/v5/REBUILD.md` step by step.
- History only (don't edit): `workflows/vulturus/v4/`, `v5-rent-wip/`, `workflows/vulturus/*.json` (v1/v2), `docs/11`–`16`, `sessions/`.

## Working on the Brain

- Edit `code/src/head.js`, `code/src/templates.js`, `code/src/tail.js`; never edit the built `code/brain.js` by hand.
- Build + test from `workflows/vulturus/v5`:
  ```bash
  node tools/build-brain.js           # code/src/* → code/brain.js
  node test/check.js                  # pass/fail checks (brain, broker commands, form parsing, templates, leaks)
  node test/conversations.js          # sample chats to read
  ```
- Deploy = put `code/brain.js` into the Brain node's `/jsCode` on the **draft**, pin-data test, owner OK, publish
  (details: `v5/REBUILD.md` §8). Changed something in n8n directly? `tools/extract.js` brings it back into the repo.
- n8n Code nodes run the file as a function body with `$` / `$input`; `test/harness.js` mocks those.
  Inside `.map()` callbacks, don't name a local `_` (the Brain uses `_`-style helpers in minified form).
- Replies exist in 4 languages (en, hi, mr, hinglish). Change all four together.
- Never show listing IDs to customers. Never let the AI promise prices, confirm bookings, or invent facts.

## Things only the owner can do / give

- n8n instance URL, workflow / data table / sheet IDs, calendar, phone numbers: not in this repo — ask.
- Logging in to n8n, Gupshup, Google: the owner signs in; never type passwords or API keys.
- Publishing a workflow, changing the Google Form, deleting calendar events or data: ask first.
