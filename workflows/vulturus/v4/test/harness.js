// Runs the Brain code outside n8n with fake node outputs, so conversations can be tested locally.
//   BRAIN=path/to/brain.js LISTINGS=path/to/listings.json node test/run.js
// The AI "Understand Message" output is mocked: pass what the AI would return as the 2nd argument of step().
const fs = require('fs');
const path = require('path');

const BRAIN = process.env.BRAIN || path.join(__dirname, '..', 'code', 'brain.js');
const LISTINGS = process.env.LISTINGS || path.join(__dirname, 'listings.sample.json');
const brain = fs.readFileSync(BRAIN, 'utf8');
const listings = JSON.parse(fs.readFileSync(LISTINGS, 'utf8'));

function runBrain({ text, session = {}, ai = {} }) {
  const nodes = {
    'WhatsApp Trigger': { messages: [{ from: '919000000001', id: 'wamid.' + Math.random(), type: 'text', text: { body: text } }], contacts: [{ profile: { name: 'Test Buyer' } }], metadata: { phone_number_id: 'x' } },
    'Get Session': session,
    'Understand Message (AI)': { output: Object.assign({ intent: 'general_chat', lang: 'en', budget_min: 0, budget_max: 0, bhk: 0, locality: '', property_type: '', furnishing: '', locality_flexible: '', reset: false, pick: 0, listing_id: '', meeting_date: '', meeting_time: '', name: '', reply: 'Hello! How can I help?' }, ai) },
    'Loop Guard': { guard_save: { recent_ts: '123', muted_until: 0 } },
  };
  const $ = n => ({ first: () => ({ json: nodes[n] }) });
  const $input = { all: () => listings.map(j => ({ json: j })) };
  return new Function('$', '$input', brain)($, $input)[0].json;
}

let sess = {};
function step(text, ai = {}, { quiet = false } = {}) {
  const o = runBrain({ text, session: sess, ai });
  sess = Object.assign({}, o.session);
  if (!quiet) {
    console.log('\n> ' + text);
    console.log(`[${o.intent}] agent=${o.needs_agent} deal=${o.session.deal || ''} budget=${o.session.budget_min}-${o.session.budget_max} bhk=${o.session.bhk} area=${o.session.locality} selected=${o.session.selected_id} slot=${o.check_slot}` + (o.buttons && o.buttons.length ? ' buttons=' + JSON.stringify(o.buttons) : ''));
    console.log(o.reply);
  }
  return o;
}
function reset(s = {}) { sess = s; }

module.exports = { step, reset, runBrain };
