# Vulturus session log: 2026-12-01 → 2026-12-04 (v5, broker commands, full export)

## Owner requests and what shipped (all live)

1. **Rent support** (12-01, from the owner's 4-point list):
   - the agent handles rentals
   - faster replies
   - asks "Buy or Rent?" first
   - Google Form gets a Sale/Rent field

   Shipped as v5:
   - Brain detects buy/rent in 4 languages, with Buy/Rent quick-reply buttons
   - listings filtered by `listing_type`, rent shown as `₹X/month · Deposit ₹Y`
   - no second AI call for lists (about 8 s → about 3–5 s)
   - `deal` column in the Leads sheet; calendar title "Site visit (Buy|Rent)"
   - form questions *Listing type* (required) and *Deposit (rent only)*, plus a Price description
   - listings sync reads rent prices as monthly and stores the deposit
2. **Reset all chat memory** (12-01, owner asked "do for all"): every row of `vulturus_sessions` deleted (25 rows,
   a copy is kept in that n8n run's data). Everyone is a new customer again.
3. **Sold listings without giving brokers sheet access** (12-02, from teammate Vedant):
   - decision: the sheet stays with the team
   - brokers send `SOLD / RENTED / AVAILABLE VUL-…` or `MY LISTINGS` to the bot number
   - only the listing's own number or an admin can change a listing
   - nothing is deleted
   - status is written to the data table and the sheet, so a sheet edit can't bring a sold listing back
   - the listing-live message teaches the commands

   Tested live by the owner on 12-03.
4. **Everything in the repo so any agent can rebuild it** (12-04): `workflows/vulturus/v5/`. It holds templates for
   both workflows, all code and prompts, schemas, `REBUILD.md`, and the render/extract/leak-check tools.
   Round-trip check: rendering the templates with the real (private) config gives back the live workflows node
   for node (46/46 and 18/18), apart from the Brain, which ships as the readable build of the same source.

## Decisions worth remembering

- Test only with pin data (MCP `test_workflow`) on the draft. Publish only after the owner says "publish".
- Real values live in a private `config.json`. The public repo has `<PLACEHOLDERS>` and `tools/check-leaks.js`
  guards that.
- Admins (may change any listing) = `ADMIN_PHONES` in config (currently the owner and Vedant).

## Open items

- Part 2: a 14-day "still available?" check with Yes/Sold buttons, and auto-pause after 3 days with no reply.
  Needs a Gupshup utility template plus a scheduled workflow. Waiting for the owner's go-ahead.
- "Did you mean VUL-…?" for shortened listing IDs (offered, not requested yet).
- The listing-live message only arrives within WhatsApp's 24-hour window. A utility template would make it reliable.
