# Session log — Vulturus v4 "broker brain" (2026-11-21 → 2026-12-01)

## Context
- Owner's own Meta developer apps were restricted, so WhatsApp runs through **Gupshup** (self-serve WhatsApp API),
  number onboarded in **coexistence** mode (WhatsApp Business app + API on the same number).
- n8n 2.x on PikaPods. Bot workflow v3 → v4 on 2026-11-21; listings sync workflow updated too.

## What changed in v4
- New Brain (`workflows/vulturus/v4/code/`): broker behaviour, no dead ends, ±15% budget stretch, nearby areas
  that actually have listings, offers recorded, photos only on request, 10-turn memory.
- Second AI step "Agent Reply (AI)" writes natural answers for questions/offers; "Finalize Reply" keeps it safe.
- Sales only (owner's instruction at the time). Rent was requested again on 2026-12-01 → v5.
- Lists show BHK · type · furnishing · sub-area · landmark · price; no listing IDs.
- Wrong-looking prices (e.g. 52000 on a sale) shown as typed but treated as unknown for budget matching.
- Booking confirmation shows broker name + phone (`91` added to 10-digit numbers; same fix for the broker alert).
- Taken slot → bot lists free 30-min slots that day. "7 pm" → explains the last visit starts 6:30 PM.
- Edited WhatsApp messages are read as text; reactions / deletions ignored.
- Google Form: new optional checkbox question **"Amenities nearby"** (+ Other); sync adds it to the description
  as "Nearby: …". Properties data table got a `landmarks` column; sheet `landmarks` column is synced.
- Sessions data table got `offer_amount`, `offer_listing`.
- Backup of the pre-v4 bot kept (inactive) in n8n.

## Data issues the team must fix
- Several listings have rent-sized prices (₹15k–52k) marked as sale: either real rentals (v5) or typos → fix in the sheet.
- One junk row ("apple") with no price/details.
- Locality values like "right bhusari" / "Park avenue" / "Near Kalyani metro station" should be real area names.
- Test visits in the bot's Google Calendar block real slots — clear them before sales.

## Open items
- v5: rent support, buy/rent buttons, speed (see `workflows/vulturus/v5-rent-wip/STATUS.md`).
- Offers are stored in the session only; not yet sent to the broker or the Leads sheet.
- Gupshup API keys are deprecated after 31 Mar 2027 → move to Customer App Tokens.
- Human handoff (pause bot + alert owner) and a bot ON/OFF switch were discussed but not built.
