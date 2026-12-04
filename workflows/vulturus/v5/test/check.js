// Pass/fail checks for the v5 system. Run after ANY change:   node test/check.js
// (Conversations you can read like a chat: node test/conversations.js)
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let passed = 0;
const t = (name, fn) => { try { fn(); passed++; console.log('ok   ', name); } catch (e) { console.error('FAIL ', name, '\n     ', e.message); process.exitCode = 1; } };

execFileSync(process.execPath, [path.join(ROOT, 'tools/build-brain.js')]);
const { runBrain } = require('./harness');

// ---------- Brain ----------
t('new customer "Hi" -> intro + Buy/Rent buttons, no 2nd AI call', () => {
  const o = runBrain({ text: 'Hi' });
  assert.strictEqual(o.intent, 'ask_deal'); assert.strictEqual(o.buttons.length, 2); assert.strictEqual(o.needs_agent, false);
  assert.match(o.reply, /Vulturus/);
});
t('tap "🔑 Rent" -> asks monthly budget', () => {
  const o = runBrain({ text: '🔑 Rent', session: { last_intent: 'ask_deal', history: 'U: Hi | A: asked: buy or rent?', last_message_id: 'x' } });
  assert.strictEqual(o.session.deal, 'rent'); assert.match(o.reply, /monthly budget/);
});
t('rent search shows only rentals with /month and no listing IDs', () => {
  const o = runBrain({ text: '2 BHK under 40k on rent', session: { history: 'x', last_message_id: 'y' }, ai: { intent: 'property_search' } });
  assert.strictEqual(o.session.deal, 'rent'); assert.match(o.reply, /\/month/); assert.doesNotMatch(o.reply, /VUL-/);
  assert.strictEqual(o.needs_agent, false);
});
t('buy search never shows rentals', () => {
  const o = runBrain({ text: '2 BHK in Baner under 1.2 cr', session: { deal: 'buy', history: 'x', last_message_id: 'y' }, ai: { intent: 'property_search' } });
  assert.doesNotMatch(o.reply, /\/month/); assert.match(o.reply, /₹/);
});
t('Hindi rent request is understood without buttons', () => {
  const o = runBrain({ text: 'नमस्ते, किराये पर घर चाहिए', ai: { lang: 'hi' } });
  assert.strictEqual(o.session.deal, 'rent'); assert.strictEqual(o.buttons.length, 0);
});
t('booking -> lead carries Buy/Rent and broker number with 91', () => {
  const d = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
  const L = require('./listings.sample.json').find(x => x.listing_type === 'rent');
  const o = runBrain({ text: 'Rahul ' + d + ' 11 am', session: { deal: 'rent', selected_id: L.listing_id, booking_status: 'in_progress', shown: '1|' + L.listing_id + '|x', history: 'x', last_message_id: 'y' }, ai: { intent: 'book_visit', name: 'Rahul', meeting_date: d, meeting_time: '11:00' } });
  assert.strictEqual(o.check_slot, true); assert.strictEqual(o.lead.deal, 'Rent'); assert.match(o.lead.broker_phone, /^91\d{10}$/);
});

// ---------- Broker commands ----------
const brokerCode = read('code/broker-command.js').replace("'<ADMIN_PHONES>'", "'919000000077'");
const listings = [
  { listing_id: 'VUL-AAAA1111', title: 'Test 2 BHK', locality: 'Kothrud', price_inr: 25000, listing_type: 'rent', status: 'available', broker_phone: '9000000001' },
  { listing_id: 'VUL-BBBB2222', title: 'Other', locality: 'Baner', price_inr: 9000000, listing_type: 'sale', status: 'sold', broker_phone: '919000000002' },
];
const broker = (from, body) => new Function('$', '$input', brokerCode)(() => ({ first: () => ({ json: { messages: [{ from, text: { body } }] } }) }), { all: () => listings.map(json => ({ json })) }).map(i => i.json);
t('broker marks own listing SOLD', () => { const o = broker('919000000001', 'SOLD VUL-AAAA1111'); assert.strictEqual(o[0].has_update, true); assert.strictEqual(o[0].status, 'sold'); });
t('stranger cannot change a listing', () => { const o = broker('919999900009', 'sold vul aaaa1111'); assert.strictEqual(o[0].has_update, false); assert.match(o[0].reply, /only the broker/); });
t('admin can change any listing', () => { const o = broker('919000000077', 'AVAILABLE VUL-BBBB2222'); assert.strictEqual(o[0].status, 'available'); });
t('MY LISTINGS lists only own listings', () => { const o = broker('919000000001', 'my listings'); assert.match(o[0].reply, /VUL-AAAA1111/); assert.doesNotMatch(o[0].reply, /VUL-BBBB2222/); });
t('router regex: customers are not treated as brokers', () => {
  const tpl = JSON.parse(read('templates/vulturus-bot.json'));
  const rx = tpl.nodes.find(n => n.name === 'Broker Command?').parameters.conditions.conditions[0].rightValue;
  const re = new RegExp(rx.slice(1, rx.lastIndexOf('/')), rx.slice(rx.lastIndexOf('/') + 1));
  for (const s of ['SOLD VUL-AB12CD', 'my listings', 'Rented VUL AB12CD']) assert.ok(re.test(s), s);
  for (const s of ['Available flats in Kothrud?', 'listings', 'properties in baner', 'Sold?', 'Hi']) assert.ok(!re.test(s), s);
});

// ---------- Listings sync ----------
const norm = read('code/listings-normalize.js');
const normalize = row => new Function('$', '$input', norm)(() => ({ first: () => ({ json: { city: 'Pune' } }) }), { all: () => [{ json: row }] })[0].json;
const base = { 'Property Title': 'T', 'Broker WhatsApp Number': '9000000001', Locality: 'Kothrud', 'Area (sq ft)': '900' };
t('form: sale "85 lakh" -> 8500000', () => assert.strictEqual(normalize({ ...base, Price: '85 lakh', 'Listing type': 'Sale' }).price_inr, 8500000));
t('form: rent "25k" + deposit "1 lakh"', () => { const r = normalize({ ...base, Price: '25k', 'Listing type': 'Rent', 'Deposit (rent only)': '1 lakh' }); assert.strictEqual(r.price_inr, 25000); assert.strictEqual(r.deposit, 100000); assert.strictEqual(r.listing_type, 'rent'); });
t('form: broker number gets 91', () => assert.strictEqual(normalize({ ...base, Price: '50 lakh' }).broker_phone, '919000000001'));

// ---------- Templates ----------
t('templates render with a sample config and leave no placeholders', () => {
  const cfg = JSON.parse(read('config.example.json'));
  for (const k of Object.keys(cfg)) if (typeof cfg[k] === 'string' && cfg[k].startsWith('<')) cfg[k] = k === 'BROKER_FORM_RESPONSES_SHEET_GID' ? 123 : 'x' + k.toLowerCase();
  cfg.BROKER_FORM_RESPONSES_SHEET_GID = 123;
  const tmp = fs.mkdtempSync(require('os').tmpdir() + '/v5-');
  fs.writeFileSync(tmp + '/cfg.json', JSON.stringify(cfg));
  execFileSync(process.execPath, [path.join(ROOT, 'tools/render.js'), '--config', tmp + '/cfg.json', '--out', tmp], { stdio: 'pipe', cwd: ROOT });
  for (const f of ['vulturus-bot.json', 'vulturus-listings-sync.json']) {
    const s = fs.readFileSync(tmp + '/' + f, 'utf8');
    assert.doesNotMatch(s, /<(GUPSHUP|LEADS|PROPERTIES|SESSIONS|CALENDAR|WEBHOOK|BROKER_|ADMIN|META)[A-Z_]*>/, f);
    assert.doesNotMatch(s, /@file:/, f);
  }
});
t('no real IDs / phone numbers in the repo folder', () => execFileSync(process.execPath, [path.join(ROOT, 'tools/check-leaks.js')], { stdio: 'pipe' }));

console.log(`\n${passed} passed` + (process.exitCode ? ', SOME FAILED' : ''));
