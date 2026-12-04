> **Historical (replaced on 2026-12-01).** The live system is now [`../v5/`](../v5/README.md).

# Vulturus v4 — "broker brain" (live since 2026-11-21)

WhatsApp real-estate assistant for Pune, running in n8n with WhatsApp through **Gupshup** (not Meta's app directly).
v4 replaced the v3 Brain with a broker-style bot: no dead ends, ±15% budget stretch, nearby areas, offers,
photos on request, 10-turn memory, broker phone in confirmations, free-slot suggestions.

> The code in `code/` is what runs live. The live n8n Brain node holds a **minified** copy of `code/brain.js`
> with identical behaviour (it was minified only to fit through the browser when deploying).

## Message flow (live workflow "Vulturus v4 – Gupshup (LIVE)")

```
Gupshup Webhook ─► WhatsApp Trigger (code/whatsapp-trigger.js: Gupshup/Meta payload → Meta shape; edits → text; reactions ignored)
  ─► Is Text? ──no──► Is Message? ─► Send Unsupported ("I can only read text")
  ─► Typing… ─► Get Session (data table: sessions, by phone)
  ─► Loop Guard (code/loop-guard.js: dedupe, flood mute 30 min) ─► New Message? ──no──► Guard Row ─► Save Guard
  ─► Understand Message (AI)   chainLlm + gpt-4.1-mini + structured output (intent, lang, bhk, budget, locality, …)
  ─► Get Properties (data table: properties)
  ─► Brain (code/brain.js)  → reply draft, session, needs_agent, agent_context, booking fields
  ─► Needs Agent? ──yes──► Agent Reply (AI) (chainLlm, prompt code/agent-system-prompt.md, temp 0.5) ─┐
  │               ──no───────────────────────────────────────────────────────────────────────────┤
  └──────────────────────────────────────────────────────────────────► Finalize Reply (code/finalize-reply.js)
  ─► Check Slot? ──no──► Outgoing
                 ──yes─► Check Calendar (availability) ─► Slot Free?
                            yes ─► Create Calendar Event ─► Use Confirmed ─► Outgoing
                            no  ─► Get Day Events (all events that day) ─► Free Slots (code/free-slots.js) ─► Outgoing
  ─► Send Reply (Gupshup /wa/api/v1/msg) ─► Session Row ─► Save Session (upsert by phone)
  ─► Has Image? ─► Send Image ─► Confirmed? ─► Save Lead (Sheet) ─► Notify Broker (Gupshup template "broker_visit_alert")
```

Listings come from a separate workflow ("Vulturus v2 – Listings & sync"): Google Form → Form Responses sheet
→ Normalize Listing → Properties sheet + properties data table (also syncs on sheet edits).

## Files

| File | n8n node | What it does |
|---|---|---|
| `code/src/head.js` | Brain (part 1) | Reads trigger/session/AI output, parses budget/BHK/area, picks intent |
| `code/src/templates.js` | Brain (part 2) | Base reply texts in en / hi / mr / hinglish |
| `code/src/tail.js` | Brain (part 3) | v4 texts, listing search + ranking, replies per intent, memory, AI broker context |
| `code/brain.js` | Brain | Built from the 3 parts: `node build.js` |
| `code/finalize-reply.js` | Finalize Reply | Uses the AI broker text if safe, always appends the real list, strips IDs, saves memory |
| `code/free-slots.js` | Free Slots | When a time is taken, lists free 30-min slots that day (10 AM – 6:30 PM) |
| `code/whatsapp-trigger.js` | WhatsApp Trigger (Code) | Webhook converter |
| `code/loop-guard.js` | Loop Guard | Stops bot-to-bot loops and floods |
| `code/agent-system-prompt.md` | Agent Reply (AI) → system message | Broker persona and hard rules |
| `test/harness.js`, `test/run.js` | — | Run the Brain locally with mocked node outputs |

## Rules the Brain follows (v4)

- Sales only in v4 (rent comes in v5, see `../v5-rent-wip/`).
- Budget: within budget first, then up to **+15%** above ("owner may consider offers").
- No dead ends: exact → stretch → nearby areas that **have** listings → closest anywhere in Pune.
- Sale price under ₹5 L is treated as "unknown" for matching (data typo, e.g. 52000), but shown as typed.
- Furnishing is a ranking hint, not a filter. Amenity words (metro, school, …) rank listings whose description/landmarks mention them higher.
- Listing IDs are never shown to customers; the numbered list maps to IDs in the session (`shown`).
- Photos only when asked (`photos 2`). Offers are recorded in the session (`offer_amount`, `offer_listing`), never accepted.
- Bookings: 30-min visits, 10:00–19:00 IST, checked against Google Calendar; confirmation includes broker name + phone (10-digit numbers get `91`).
- "my office is in Hinjewadi" does not change the search area.

## Data tables (n8n)

- **sessions**: phone, customer_name, lang, last_intent, budget_min, budget_max, bhk, locality, locality_flexible,
  property_type, furnishing, shown, selected_id, meeting_date, meeting_time, booking_status, history,
  last_message_id, deal, recent_ts, muted_until, offer_amount, offer_listing
- **properties**: listing_id, status, title, property_type, bhk, locality, address, price_inr, area_sqft, furnishing,
  image_url, broker_name, broker_phone, description, listing_type, landmarks

## Test locally

```bash
cd workflows/vulturus/v4
node build.js
node test/run.js
```

## Deploying a change (how it was done)

No n8n public API key is used. Changes were made from a logged-in browser tab on the n8n instance with its
internal REST API (header `browser-id` = `localStorage['n8n-browserId']`):

1. **Back up**: `POST /rest/workflows` with a copy of the live workflow (inactive, webhook path changed).
2. Test on a **copy** first: different webhook path, all send/calendar/sheet nodes disabled, fake numbers (`9190000001xx`).
3. Change: `GET /rest/workflows/<id>` → edit nodes → `PATCH /rest/workflows/<id>` with `{nodes, connections, versionId}`.
4. Publish: `POST /rest/workflows/<id>/activate` with `{versionId: <new versionId>}`. **Publishing is a production change — get the owner's OK.**
5. Verify: `GET /rest/executions?filter={"workflowId":"<id>"}` and read the run data.

Real IDs (workflow IDs, data table IDs, sheet IDs, calendar, phone numbers, n8n URL) are **not** in this public repo.
Ask the owner for them.
