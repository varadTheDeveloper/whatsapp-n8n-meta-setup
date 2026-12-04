// Broker commands: SOLD / RENTED / AVAILABLE <listing id>, MY LISTINGS.
// Only the broker whose number is on the listing (or an admin) can change it.
const ADMINS = String('<ADMIN_PHONES>').split(',').map(s => s.trim()).filter(Boolean); // set in config.json
const msg = (($('WhatsApp Trigger').first().json.messages) || [])[0] || {};
const text = String((msg.text && msg.text.body) || '').trim();
const norm = p => { let d = String(p || '').replace(/\D/g, '').replace(/^0+/, ''); if (d.length === 10) d = '91' + d; return d; };
const from = norm(msg.from);
const isAdmin = ADMINS.includes(from);
const rows = $input.all().map(i => i.json).filter(r => r && r.listing_id);
const byId = id => rows.find(r => String(r.listing_id).toUpperCase() === id);
const ids = [...new Set([...text.matchAll(/\bVUL[-\s]?([A-Z0-9]{4,12})\b/gi)].map(m => 'VUL-' + m[1].toUpperCase()))];
const money = n => { n = Number(n) || 0; if (!n) return 'price not set'; if (n >= 1e7) return '₹' + (n / 1e7).toFixed(2).replace(/\.?0+$/, '') + ' Cr'; if (n >= 1e5) return '₹' + (n / 1e5).toFixed(1).replace(/\.0$/, '') + ' L'; return '₹' + n.toLocaleString('en-IN'); };
const isRent = r => /rent|lease/i.test(String(r.listing_type || ''));
const st = r => String(r.status || '').toLowerCase() || 'available';
const icon = s => s === 'available' ? '🟢' : s === 'paused' ? '⏸️' : '🔴';
const line = r => icon(st(r)) + ' *' + String(r.title || '').trim() + '* (' + r.listing_id + ')\n   ' + (r.locality || 'Pune') + ' · ' + money(r.price_inr) + (isRent(r) && r.price_inr ? '/month' : '') + ' · ' + st(r).toUpperCase();
const HOW = 'To update a listing, reply:\n*SOLD VUL-XXXX* · *RENTED VUL-XXXX* · *AVAILABLE VUL-XXXX*\n*MY LISTINGS* to see all yours.';

let reply = '';
const updates = [];
if (/^\s*my\s+(listings?|properties|property)\s*[.!?]*\s*$/i.test(text)) {
  const mine = rows.filter(r => norm(r.broker_phone) === from);
  reply = mine.length
    ? '📋 *Your listings on Vulturus* (' + mine.length + ')\n\n' + mine.slice(0, 15).map(line).join('\n\n') + (mine.length > 15 ? '\n\n…and ' + (mine.length - 15) + ' more.' : '') + '\n\n' + HOW
    : 'No listings are registered with this number (+' + from + ').\nListings are linked to the WhatsApp number given in the listing form.';
} else {
  const verb = ((text.match(/^\s*(sold|rented|available|unsold)/i) || [])[1] || '').toLowerCase();
  const status = verb === 'available' || verb === 'unsold' ? 'available' : verb === 'rented' ? 'rented' : 'sold';
  const done = [], same = [], notMine = [], missing = [];
  for (const id of ids) {
    const r = byId(id);
    if (!r) { missing.push(id); continue; }
    if (!isAdmin && norm(r.broker_phone) !== from) { notMine.push(id); continue; }
    if (st(r) === status) { same.push(r); continue; }
    updates.push({ listing_id: r.listing_id, status, sheet_status: status.charAt(0).toUpperCase() + status.slice(1) });
    done.push(r);
  }
  const parts = [];
  if (done.length) parts.push((status === 'available' ? '🟢 Back on Vulturus, customers can see it again:' : '✅ Marked *' + status.toUpperCase() + '* and removed from Vulturus:') + '\n' + done.map(r => '• *' + String(r.title || '').trim() + '* (' + r.listing_id + ')').join('\n'));
  if (same.length) parts.push('ℹ️ Already ' + status + ': ' + same.map(r => r.listing_id).join(', '));
  if (notMine.length) parts.push('⚠️ ' + notMine.join(', ') + ': only the broker who listed it can change it.');
  if (missing.length) parts.push('❓ Not found: ' + missing.join(', ') + '. Send *MY LISTINGS* to see your listing IDs.');
  if (done.length && status !== 'available') parts.push('If this was a mistake, reply *AVAILABLE ' + done[0].listing_id + '*.');
  reply = parts.join('\n\n') || HOW;
}
const base = { phone: from, reply };
return updates.length ? updates.map(u => ({ json: Object.assign({}, base, u, { has_update: true }) })) : [{ json: Object.assign({}, base, { has_update: false, listing_id: '', status: '' }) }];
