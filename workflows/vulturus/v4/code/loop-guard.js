// Loop guard: stops reply loops with other bots / auto-replies and message floods (saves money).
const row = $('Get Session').first().json || {};
const msg = (($('WhatsApp Trigger').first().json || {}).messages || [])[0] || {};
const text = String((msg.text && msg.text.body) || '').trim();
const phone = String(msg.from || '');
const now = Math.floor(Date.now() / 1000);
const recent = String(row.recent_ts || '').split(',').map(Number).filter(t => t > now - 300);
recent.push(now);
const clip = s => String(s).replace(/\\s+/g, ' ').slice(0, 140);
const lastTurn = String(row.history || '').split(' ## ').filter(Boolean).pop() || '';
const lastUser = (lastTurn.split(' | A: ')[0] || '').replace(/^U: /, '');
const isNew = String(row.last_message_id || '') !== String(msg.id || '');
const dup = text.length > 40 && clip(text) === lastUser;            // same long message again = auto-reply loop
const burst = recent.filter(t => t > now - 60).length > 8;           // more than 8 messages in a minute
const mutedUntil = Number(row.muted_until || 0);
const muted = mutedUntil > now;
const proceed = isNew && !muted && !dup && !burst && !!phone;
return [{ json: Object.assign({}, row, {
  proceed,
  guard: { isNew, dup, burst, muted },
  guard_save: { phone, recent_ts: recent.slice(-12).join(','), muted_until: burst ? now + 1800 : mutedUntil }
}) }];