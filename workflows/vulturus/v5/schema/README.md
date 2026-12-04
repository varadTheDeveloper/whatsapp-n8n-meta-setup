# Everything outside n8n that Vulturus needs

The two n8n workflows depend on the pieces below. On a new setup, create them **before** importing the workflows.
Real IDs never go in this repo. Write them in your private `config.json` (see `../config.example.json`).

## 1. n8n Data Tables

Exact names, columns and types are in [`data-tables.json`](data-tables.json):

- `vulturus_properties` holds the listings the bot shows. Only `status = available` is shown.
- `vulturus_sessions` holds one row per WhatsApp number: the conversation memory and the loop guard.

Create them in n8n (**Overview → Data tables → Create**), or let an agent do it with the n8n MCP tools
`create_data_table` / `add_data_table_column`. Copy each table's ID from its URL into
`PROPERTIES_DATA_TABLE_ID` / `SESSIONS_DATA_TABLE_ID`.

## 2. Google Sheets (3 files, all in the bot's Google account)

The header row must match exactly; n8n maps columns by these names. Sheet tab = the first tab (`gid=0`)
unless noted.

### a) Leads / Meetings: `LEADS_SHEET_ID`
Written by the bot's **Save Lead (Sheet)** node on every confirmed site visit.
```
lead_id, customer_name, phone_number, property_id, budget, area, meeting_date, meeting_time, conversation_summary,
lead_score, status, created_at, id, start, end, creator, organizer, created, updated, etag, eventType, htmlLink,
iCalUID, kind, reminders, sequence, deal
```
`deal` = `Buy` or `Rent`. Columns `id … sequence` are leftovers of an older Google Calendar mapping. Keep them so the
node mapping stays valid.

### b) Properties: `PROPERTIES_SHEET_ID`
The team's master list. Written by the listings sync (**Save Property**) when a broker submits the form. The team
edits it by hand too. Any edited row is copied to the `vulturus_properties` table within about 1 minute.
```
Property id, Area, Micro_area, PropertyType, BHK, Price, Carpet area, possession_status, builder, parking, amenities,
description, landmarks, latitude, longitude, maps_link, image_urls, broker_name, broker_contact, date_added,
availability, listing_id, status, title, property_type, bhk, locality, address, lat, lng, price_inr, area_sqft,
furnishing, image_url, drive_file_ids, broker_phone, created_at, listing_type, deposit
```
The first 21 columns are from the original manual sheet. The sync writes the snake_case ones. To hide a listing
by hand, set `status` to `Sold`, `Rented` or `Paused`. Set it back to `Available` to show it again.

### c) Broker's Form (Responses): `BROKER_FORM_RESPONSES_SHEET_ID` + tab `Form Responses 1`
Created by Google Forms (**Responses → Link to Sheets**). Its tab ID (`gid=…` in the URL) is
`BROKER_FORM_RESPONSES_SHEET_GID` and is a **number** in config.json.
The listings sync polls this tab every minute for new rows.

## 3. Google Form: "Broker's Form"

Brokers add listings here. The sync finds answers **by question title**, matching case-insensitively and by
"contains", so keep these titles:

| # | Question title | Type | Required | Notes |
|---|---|---|---|---|
| 1 | Broker Name | Short answer | yes | |
| 2 | Broker WhatsApp Number | Short answer | yes | 10 digits is fine. `91` is added. This number receives the "listing is live" message and is the **only** number (besides admins) allowed to mark the listing SOLD |
| 3 | Property Title | Short answer | yes | Rows without a title are skipped |
| 4 | Property Type | Multiple choice | yes | Apartment / Villa / Plot / Commercial |
| 5 | BHK | Short answer or dropdown | | first number is used |
| 6 | Locality | Short answer | yes | e.g. Kothrud |
| 7 | Full Address | Paragraph | | |
| 8 | Price | Short answer | yes | Description: *Sale: total price (e.g. 85 lakh). Rent: monthly rent (e.g. 25000)* |
| 9 | Area (sq ft) | Short answer | | |
| 10 | Furnishing | Multiple choice | | Unfurnished / Semi-furnished / Furnished |
| 11 | Description | Paragraph | | metro / school etc. here help the bot answer questions |
| 12 | Property Photos | File upload | | the first photo is made public and used as `image_url` |
| 13 | Amenities nearby | Checkboxes | | e.g. Metro, School, College, Hospital, IT park, Mall, Market |
| 14 | Listing type | Multiple choice | **yes** | **Sale / Rent** |
| 15 | Deposit (rent only) | Short answer | | "1 lakh", "100000", "50k" all work |

How prices are read (`code/listings-normalize.js`):
- Sale: `85 lakh` / `1.2 Cr` / `8500000` / `85` (a bare number under 1000 means lakh).
- Rent: `25000` / `25k` / `25` (a bare number under 1000 means thousand).
- Deposit: `1 lakh` / `50k` / `100000` / `2` (≤10 means lakh).

## 4. Gupshup (WhatsApp Business API provider)

| What | Where it goes |
|---|---|
| WhatsApp number of the bot, digits with country code (e.g. `9198…`) | `GUPSHUP_SOURCE_NUMBER` |
| Gupshup **app name** (exactly as in the dashboard) | `GUPSHUP_APP_NAME` |
| Gupshup **API key** | n8n credential **Header Auth**: name `apikey`, value = the key. **The owner pastes it**, never an agent |
| Callback / webhook URL | Gupshup dashboard → app → Webhooks: `https://<your-n8n>/webhook/<WEBHOOK_PATH>` (the production URL, **not** `/webhook-test/`), payload format **Meta (v3)**, event **Message**. `WEBHOOK_PATH` = any hard-to-guess string, e.g. `vulturus-gupshup-<random>` |
| Template `broker_visit_alert` | `BROKER_TEMPLATE_ID` = its template ID (UUID) from Gupshup → Templates |

**`broker_visit_alert`** (category *Utility*, language English) is sent to the broker when a visit is booked. It
works outside WhatsApp's 24-hour window. The bot fills exactly **5 variables, in this order**:
`{{1}}` property title (listing ID), `{{2}}` customer name, `{{3}}` customer WhatsApp number, `{{4}}` date,
`{{5}}` time. Suggested text if you must create it again:
```
New site visit booked on Vulturus 🏡
Property: {{1}}
Customer: {{2}}
Phone: {{3}}
Date: {{4}}
Time: {{5}}
Please call the customer to confirm.
```
Other messages are normal session messages (`/wa/api/v1/msg`): text, image and **quick_reply** (the Buy/Rent
buttons). Button taps come back as text through the `WhatsApp Trigger` Code node.

## 5. Google Calendar

One calendar for site visits (the bot's Google account works). Its ID (the account e-mail for the primary
calendar) is `CALENDAR_ID`. The bot checks for clashes, creates 30-minute events titled
`Site visit (Buy|Rent): <title> (<listing id>)`, and lists free slots when a time is taken. Visit hours are
10:00–19:00 IST; the last start is 18:30 (`OPEN`/`CLOSE` at the top of `code/src/head.js` and `code/free-slots.js`).

## 6. OpenAI

One API key → n8n **OpenAI** credential (the owner pastes it). Both AI nodes use `gpt-4.1-mini`:
- **Understand Message (AI)**: every customer message → intent and details as JSON. Prompt: `../prompts/understand-system.md`.
- **Agent Reply (AI)**: only for free questions and offers. It writes the broker-style answer. Prompt: `../prompts/agent-broker.md`.

Property lists, the Buy/Rent question and bookings skip the second AI call (faster).
