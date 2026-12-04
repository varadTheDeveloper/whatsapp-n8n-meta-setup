> **Superseded (2026-12-01): all of this was finished and went live. The current system is in [`../v5/`](../v5/README.md).**

# Vulturus v5 — rent support + faster replies (WORK IN PROGRESS, NOT LIVE)

Requested by the owner on 2026-12-01:

1. The bot must handle **rental** properties too (v4 says "we only sell").
2. **Faster replies.**
3. **Ask "buy or rent?" first** (tap buttons), then show matching properties.
4. Add **rent or buy** to the Google Form (and everything else that needs it).

## Done (in `src/`, tested locally only)

- Buy/rent detection from the message (English, Hindi, Marathi, Hinglish; button titles match), AI `deal` field as fallback.
- New intent `ask_deal`: greeting / first message / search without buy-or-rent → reply + `buttons: ["🏠 Buy","🔑 Rent"]` (localized).
- After the button tap, the search continues with what they already said.
- Switching buy ↔ rent clears the old budget and offer.
- Rent budgets are monthly: "25k" = ₹25,000/month, ±15% like sales. A small budget with no buy/rent word (e.g. "under 30k") is treated as rent.
- Listings filtered by `listing_type` (rent vs sale). Rent prices shown as `₹25,000/month`, plus `Deposit ₹1 L` if `deposit` is set.
- "We only sell" replies removed; texts per deal (`ask_criteria` / `ask_criteria_rent`, `budget_check`).
- **Speed:** `needs_agent = false` for property lists and pick prompts (skips the 2nd AI call). The AI broker still writes general answers and offer replies.
- Brain output has new fields: `buttons`, `deal`. Lead object should get `deal` (not yet added).

Test: from `workflows/vulturus/v4`:
```bash
node build.js ../v5-rent-wip && BRAIN=../v5-rent-wip/brain.js node ../v5-rent-wip/test-rent.js
```

## Still to do

### Bot workflow
- [ ] **Send Reply** node: when `$json.buttons` has items, send a Gupshup quick-reply message instead of text:
  `{"type":"quick_reply","msgid":"deal","content":{"type":"text","text":<reply>},"options":[{"type":"text","title":"🏠 Buy"},{"type":"text","title":"🔑 Rent"}]}`
  (button replies already arrive as text via `code/whatsapp-trigger.js`). Check the current Send Reply body first.
- [ ] **Finalize Reply**: remove the old "for rent" unsafe check; keep `buttons`.
- [ ] **Agent system prompt**: "sells AND rents"; rent questions (move-in date, family/bachelors, deposit, lease length); never invent deposit/maintenance.
- [ ] **Understand Message (AI)** prompt/schema: make sure `deal` = buy | rent | "" is extracted.
- [ ] **Lead**: add `deal` to the lead object; add a **Buy/Rent** column to the Leads sheet; calendar event title "Site visit (Rent): …".
- [ ] Measure speed before/after (execution durations), report real numbers.

### Google Form / sheets / sync
- [ ] Form: required multiple-choice **"Listing type"** (Sale / Rent) near the top. `Normalize Listing` already reads it (`pick('listing type', …)`).
- [ ] Form: optional **"Deposit"**; Price help text "Sale: total price (85 lakh). Rent: monthly rent (25000)".
- [ ] Normalize Listing: read deposit; for rent listings do **not** apply the "52 = 52 lakh" rule (rent 25000 stays 25000).
- [ ] Properties sheet: add `listing_type` + `deposit` columns; existing rows = sale unless the team says otherwise.
- [ ] Clean Listing / Clean Changed Rows / Clean All Rows: copy `listing_type`, `deposit`.
- [ ] properties data table: add `deposit` column (upserts use auto-map, so add the column BEFORE deploying the sync change).
- [ ] Ask the team which existing listings (₹15k/20k/35k/40k/52k prices) are really rentals.

### Release
- [ ] Back up the live workflow, deploy to a test copy, run rent + buy chats, then publish after the owner's OK.
