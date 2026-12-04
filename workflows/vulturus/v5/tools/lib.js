// Shared helpers for extract.js / render.js / check-leaks.js.
// The repo is PUBLIC: templates hold <PLACEHOLDERS>, real values live only in a private config.json.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// Which file each Code node / prompt lives in. Same file can serve several nodes (they must be identical).
const CODE_FILES = {
  'WhatsApp Trigger': 'code/whatsapp-trigger.js',
  'Loop Guard': 'code/loop-guard.js',
  'Guard Row': 'code/guard-row.js',
  'Brain': 'code/brain.js', // BUILT from code/src/* by tools/build-brain.js, never edited by hand
  'Finalize Reply': 'code/finalize-reply.js',
  'Free Slots': 'code/free-slots.js',
  'Broker Command': 'code/broker-command.js',
  'Normalize Listing': 'code/listings-normalize.js',
  'Build Property Row': 'code/listings-build-row.js',
  'Clean Listing': 'code/listings-clean-rows.js',
  'Clean Changed Rows': 'code/listings-clean-rows.js',
  'Clean All Rows': 'code/listings-clean-rows.js',
};
const PROMPT_FILES = {
  'Understand Message (AI)': 'prompts/understand-system.md',
  'Agent Reply (AI)': 'prompts/agent-broker.md',
};
const TEMPLATES = {
  bot: 'templates/vulturus-bot.json',
  sync: 'templates/vulturus-listings-sync.json',
};
// Keys in config.json that are swapped for <KEY> in the public repo (credentials handled separately).
const VALUE_KEYS = [
  'GUPSHUP_SOURCE_NUMBER', 'GUPSHUP_APP_NAME', 'BROKER_TEMPLATE_ID', 'WEBHOOK_PATH', 'CALENDAR_ID',
  'LEADS_SHEET_ID', 'PROPERTIES_SHEET_ID', 'BROKER_FORM_RESPONSES_SHEET_ID', 'BROKER_FORM_RESPONSES_SHEET_GID',
  'SESSIONS_DATA_TABLE_ID', 'PROPERTIES_DATA_TABLE_ID', 'ADMIN_PHONES', 'META_PHONE_NUMBER_ID',
];
const CRED_ID = t => `<CRED_ID:${t}>`;
const CRED_NAME = t => `<CRED_NAME:${t}>`;

const read = p => fs.readFileSync(path.resolve(ROOT, p), 'utf8');
const write = (p, s) => { const f = path.resolve(ROOT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const loadConfig = p => {
  if (!p) throw new Error('pass --config <path to your PRIVATE config.json> (copy config.example.json)');
  return JSON.parse(fs.readFileSync(path.resolve(p), 'utf8'));
};
const arg = (name, def) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : def; };

// Walk every value of a JSON tree; fn(value) returns the replacement.
function mapDeep(v, fn) {
  if (Array.isArray(v)) return v.map(x => mapDeep(x, fn));
  if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) o[k] = mapDeep(v[k], fn); return o; }
  return fn(v);
}

module.exports = { ROOT, CODE_FILES, PROMPT_FILES, TEMPLATES, VALUE_KEYS, CRED_ID, CRED_NAME, read, write, loadConfig, arg, mapDeep };
