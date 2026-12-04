# Vulturus v5: the live system (as of 2026-12-04)

Vulturus is a WhatsApp property assistant for Pune. Customers chat in English, Hindi, Marathi or Hinglish to
**buy or rent** homes, see listings, get photos, make offers and book free site visits. Brokers add listings
with a Google Form and manage them (SOLD / RENTED / AVAILABLE) by WhatsApp. It runs on **n8n** with
**Gupshup** as the WhatsApp provider, **OpenAI gpt-4.1-mini**, Google Sheets/Forms/Drive/Calendar, and two n8n
Data Tables.

- **Rebuild from zero / move to another n8n:** [`REBUILD.md`](REBUILD.md)
- **Sheets, form, data tables, Gupshup template:** [`schema/`](schema/README.md)
- **Run the checks:** `node test/check.js`. To read sample chats: `node test/conversations.js`

## Folder map

| Path | What |
|---|---|
| `templates/vulturus-bot.json` | WhatsApp bot workflow (46 nodes), with `<PLACEHOLDERS>` instead of real IDs and `@file:` markers for code |
| `templates/vulturus-listings-sync.json` | Listings & sync workflow (18 nodes) |
| `code/src/{head,templates,tail}.js` | **Brain** source. Edit here; `tools/build-brain.js` joins them into `code/brain.js` |
| `code/*.js` | every other Code node (node ↔ file map in `tools/lib.js`) |
| `prompts/` | system prompts of the two AI nodes |
| `config.example.json` | every real value a setup needs (copy it somewhere private) |
| `tools/render.js` | templates + code + your private config → `dist/*.json` ready to import |
| `tools/extract.js` | the reverse: a workflow downloaded from n8n → templates + code (real values swapped back to placeholders) |
| `tools/check-leaks.js` | fails if a real ID, phone number, e-mail or instance URL is in this folder |
| `test/` | harness that runs the Brain outside n8n, sample listings, `check.js` (pass/fail), `conversations.js` (readable chats) |

## Workflow 1: WhatsApp bot

```
Gupshup Webhook → WhatsApp Trigger (Code: Gupshup payload → Meta shape; button taps → text)
  → Is Text? ──no──→ Is Message? → Send Unsupported
  → Typing… → Get Session (vulturus_sessions) → Loop Guard (bot loops / floods) → New Message?
      no → Guard Row → Save Guard
      yes → Broker Command? (regex: "SOLD|RENTED|AVAILABLE VUL-…" or "my listings")
          yes → Get All Listings (Broker) → Broker Command (Code: who may change what)
                 → Has Update? → Mark Listing (Table) + Mark Listing (Sheet) → Send Broker Reply
          no  → Understand Message (AI, gpt-4.1-mini, structured output) → Get Properties (status = available)
                 → Brain (Code: intent, buy/rent, search, ranking, offers, booking, replies in 4 languages)
                 → Needs Agent? ──yes→ Agent Reply (AI, broker tone) ─┐
                                └─no─────────────────────────────────┴→ Finalize Reply
                 → Check Slot? ──yes→ Check Calendar → Slot Free? ──yes→ Create Calendar Event → Use Confirmed
                                                                 └─no→ Get Day Events → Free Slots
                 → Outgoing → Send Reply (text, or quick_reply buttons when Brain sends `buttons`)
                 → Session Row → Save Session → Has Image? → Send Image
                 → Confirmed? → Save Lead (Sheet, with Buy/Rent) → Notify Broker (template broker_visit_alert)
```
Errors on the AI/Brain/Calendar nodes go to **Send Fallback** (a polite "please try again").

Customer flow in short:
1. A new customer gets the intro and "Buy or Rent?" as **buttons**. If the message already says rent/buy
   (any language), the buttons are skipped.
2. Search: budget (rent = monthly), BHK, area (nearby areas known), furnishing, type. The bot shows up to 3
   matches with BHK, furnishing, sub-area and price (`/month` + deposit for rentals), and never shows listing IDs.
   Budget stretch is ±15%. When nothing matches exactly, it shows the closest options and says what's different.
3. Then the customer can ask for `photos 1`, ask questions (answered by the AI broker from the listing's facts
   only), make an offer (recorded, never accepted by the bot), or book a visit by sending the number, a date,
   a time and their name.
4. Booking: 10:00–19:00 IST, 30-minute slots, clash check. A taken time gets a list of that day's free slots.
   Confirmation includes the broker's name and number. The lead is saved to the sheet with Buy/Rent, and the
   broker gets a WhatsApp template.

Speed: property lists, the Buy/Rent question and pick prompts use **one** AI call (about 4–5 s). Free questions
use two (about 8 s).

## Workflow 2: Listings & sync

```
Form Response Trigger (new form row, every minute) → Config → Normalize Listing (prices, rent/sale, deposit, 91-prefix)
   → Has Photo? → Make Photo Public (Drive)
   → Build Property Row → Save Property (Properties sheet) → Notify Broker (Listing Live): ID + how to mark SOLD
                        → Clean Listing → Upsert Listing (vulturus_properties)
Properties Sheet Changed (any edit, every minute) → Clean Changed Rows → Upsert Changed (vulturus_properties)
Run Full Import (manual) → Read Properties Sheet → Clean All Rows → Upsert All (vulturus_properties)
```
The bot reads **only** the data table, which keeps it fast. The sheet is the team's editable master copy.

## Broker commands (WhatsApp, to the bot number)

| Send | Result |
|---|---|
| `SOLD VUL-XXXX` / `RENTED VUL-XXXX` | listing hidden from customers (status in table + sheet) |
| `AVAILABLE VUL-XXXX` | shown again |
| `MY LISTINGS` | the broker's listings with ID, price, status |

Only the number on the listing (`broker_phone`) or an `ADMIN_PHONES` number may change a listing. Nothing is
deleted. The listing-live message teaches brokers these commands.

## Version history

- **v5 + broker commands (2026-12-01 → 12-03, live):**
  - rent support (form `Listing type` + `Deposit`; monthly prices)
  - Buy/Rent buttons
  - faster lists
  - Buy/Rent in the Leads sheet and calendar title
  - SOLD/RENTED/AVAILABLE/MY LISTINGS by WhatsApp
- **v4 (2026-11-21):** broker-style brain (offers, photos, nearby areas, memory, loop guard, free slots).
  See `../v4/` and `../../../sessions/2026-11-21-vulturus-v4-session.md`.
- v1–v3 are in `../*.json` and `docs/11`–`16`.

Note: the Brain in production was pasted minified. `code/brain.js` is the readable build of the same source
(same behaviour). Either can be deployed.

## Open items (not built yet)

- **Part 2, stale listings:** every 14 days, ask each broker "still available?" with Yes/Sold buttons and
  auto-pause after 3 days without a reply. Needs a new Gupshup utility template and a scheduled workflow. Status
  `paused` is already understood by the bot and by `MY LISTINGS`.
- "Did you mean VUL-…?" when a broker types a shortened listing ID.
- The listing-live message is a session message, so it only arrives if the broker messaged the bot in the last
  24 hours. A utility template would fix this.
