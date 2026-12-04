# Rebuild Vulturus from this repo (for any AI agent or person)

Follow these steps in order to set up the live Vulturus system (WhatsApp real-estate bot for Pune) on a **new**
n8n instance, or to repair the current one. Read `../../../AGENTS.md` §3 (safety) and `../../../CLAUDE.md` first.

**Golden rules**
- This repo is **public**. Real IDs, phone numbers, keys and URLs go only in your private `config.json`, never in a commit.
  Run `node tools/check-leaks.js` before every commit.
- **The owner** signs in to n8n, Gupshup, Google and OpenAI and pastes API keys. Agents never type passwords or keys.
- Ask the owner before **publishing** a workflow, changing the Google Form, or deleting data or calendar events.
- Never run the bot manually without pin data (a test run must not send real WhatsApp messages). Use
  `test_workflow` with pin data (MCP) or a copy of the workflow.

---

## 0. What you need

| Item | Who |
|---|---|
| n8n 2.x instance (self-hosted or cloud) with **Data Tables** | owner gives URL + login |
| Gupshup app with an approved WhatsApp number | owner |
| Google account for the bot (Sheets, Forms, Drive, Calendar) | owner signs in |
| OpenAI API key | owner pastes into n8n |
| Node.js 18+ to run the tools | agent |

Run the checks once to see that everything in the repo is consistent:
```bash
cd workflows/vulturus/v5
node test/check.js          # 16+ checks must say "ok"
```

## 1. Google: sheets, form, calendar

Use the exact headers and questions in [`schema/README.md`](schema/README.md):
1. Create the **Leads / Meetings** sheet (header row §2a) → its ID is `LEADS_SHEET_ID` (the long part of the URL
   between `/d/` and `/edit`).
2. Create the **Properties** sheet (header row §2b) → `PROPERTIES_SHEET_ID`.
3. Create the **Broker's Form** (§3, **ask the owner first** if a form already exists), then
   **Responses → Link to Sheets → new sheet** → `BROKER_FORM_RESPONSES_SHEET_ID`, and the tab's `gid` →
   `BROKER_FORM_RESPONSES_SHEET_GID` (a number).
4. Pick the calendar for visits → `CALENDAR_ID` (for the primary calendar, the account e-mail).

Moving an existing setup? Reuse the same sheets, form and calendar. Only the n8n side changes.

## 2. n8n credentials (the owner pastes the secrets)

Create these in n8n → **Credentials → Add credential**. Write each one's **ID** (it's in the URL when you open it)
into `config.json → credentials`. If you skip the IDs, you pick them on each red node after importing.

| config key | n8n credential type | Notes |
|---|---|---|
| `httpHeaderAuth` | **Header Auth** | Name `apikey`, Value = Gupshup API key |
| `openAiApi` | **OpenAI** | API key |
| `googleSheetsOAuth2Api` | **Google Sheets OAuth2** | bot's Google account |
| `googleSheetsTriggerOAuth2Api` | **Google Sheets Trigger OAuth2** | same account |
| `googleDriveOAuth2Api` | **Google Drive OAuth2** | makes listing photos public |
| `googleCalendarOAuth2Api` | **Google Calendar OAuth2** | same account |

Self-hosted n8n needs its own Google OAuth client (Google Cloud console). Set its consent screen to
**In production**, or the tokens expire after 7 days (`../../../docs/16-pikapods-migration-2026-11-11.md`).

## 3. n8n Data Tables

Create `vulturus_properties` and `vulturus_sessions` with the columns in
[`schema/data-tables.json`](schema/data-tables.json). An agent with the n8n MCP can do this with
`create_data_table` and `add_data_table_column`. Put both IDs (from the table URL) in `config.json`.

## 4. Gupshup

Follow `schema/README.md` §4:
- Fill `GUPSHUP_SOURCE_NUMBER` and `GUPSHUP_APP_NAME`.
- Choose a `WEBHOOK_PATH` (random, hard to guess).
- Make sure the template **`broker_visit_alert`** exists and is approved. Put its ID in `BROKER_TEMPLATE_ID`.

Set the Gupshup callback URL **after** the bot workflow is published (step 7).

## 5. Fill `config.json` and render the workflows

```bash
cp config.example.json ~/vulturus-config.json   # OUTSIDE the repo
# fill every <VALUE>; ADMIN_PHONES = comma-separated numbers with 91 that may change ANY listing
node tools/render.js --config ~/vulturus-config.json      # -> dist/vulturus-bot.json, dist/vulturus-listings-sync.json
```
`render` builds the Brain from `code/src`, puts all code and prompts into the nodes, and fills the IDs.
It lists anything left unfilled. `dist/` is git-ignored because it contains real IDs.

## 6. Import into n8n

Use **one** of these:
- n8n UI: **Workflows → ⋯ → Import from File**, once per file.
- n8n public API: `POST /api/v1/workflows` with the file's JSON (name, nodes, connections, settings).
- An agent can also rebuild node by node with the n8n MCP `update_workflow` operations.

After import, open every node with a red warning and pick the credential. Do **not** publish yet.

## 7. Test, then go live (owner's OK needed)

1. **Pin-data tests** (MCP `prepare_workflow_pin_data` + `test_workflow`): pin `Gupshup Webhook`, the AI nodes,
   every Gupshup/Google node and every **Save/Mark** data-table node, so nothing real is written or sent.
   Use fake numbers like `919999900001`. Cases to run:
   - "Hi" → reply has 2 `buttons`
   - tap "🔑 Rent"
   - "2 BHK Kothrud under 25k"
   - a buy search
   - a booking
   - `MY LISTINGS` from a broker number
   - `SOLD VUL-…` from a stranger, which must be refused

   Read each run's `Finalize Reply` / `Broker Command` output.
2. Publish **Listings & sync** first, then the **bot**.
   **Switching from an old instance:** unpublish the old bot first, then publish the new one, then update the
   Gupshup callback URL. Two live bots on one number means double replies.
3. Set the Gupshup callback URL to `https://<n8n>/webhook/<WEBHOOK_PATH>`.
4. Load existing listings: open **Listings & sync** and run **Run Full Import**. It copies the Properties sheet
   into `vulturus_properties`. This is the only manual run allowed, because it has no WhatsApp trigger.
5. Real checks from a phone:
   - "Hi" → intro + Buy/Rent buttons
   - Rent → search
   - a broker number sends `MY LISTINGS`
   - submit one test listing in the form → the broker gets "✅ Your listing is live"

   Then mark the test listing `SOLD`.

## 8. Changing the system later (keep the repo the source of truth)

| Change | Do this |
|---|---|
| Bot wording / logic | edit `code/src/*.js` → `node tools/build-brain.js` → `node test/check.js` → put `code/brain.js` into the **Brain** node's code (MCP `update_workflow` → `setNodeParameter` `/jsCode`) on the **draft** → pin-data test → owner OK → publish |
| Other Code nodes / prompts | edit `code/*.js` or `prompts/*.md` the same way. The node ↔ file map is in `tools/lib.js` |
| Changed something directly in n8n | download the workflow (⋯ → Download) → `node tools/extract.js --config <private> --kind bot --in <file>` (or `--kind sync`) → `node test/check.js` → commit |
| New Code node | add it to `CODE_FILES` in `tools/lib.js`, then extract |

Always `node test/check.js` and `node tools/check-leaks.js --config <private config>` before committing.
