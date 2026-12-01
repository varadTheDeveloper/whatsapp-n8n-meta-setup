// Gupshup webhook -> same shape the old Meta "WhatsApp Trigger" produced
// (messages / contacts / metadata), so every node after this keeps working.
const b = $input.first().json.body || {};

// Meta format (v3): { object, entry: [ { changes: [ { value: {...} } ] } ], gs_app_id }
if (Array.isArray(b.entry)) {
  const v = (((b.entry[0] || {}).changes || [])[0] || {}).value || {};
  const out = { ...v, metadata: v.metadata || {} };
  if (out.messages && out.messages[0]) {
    const m = out.messages[0];
    if (m.type === 'edit' || m.edit) { const em = (m.edit && m.edit.message) || {}; const body = (em.text && em.text.body) || ''; if (!body) return [{ json: { ignored: true, event: 'edit' } }]; out.messages = [{ ...m, type: 'text', text: { body } }]; return [{ json: out }]; }
    if (['reaction', 'revoke', 'unsupported', 'system', 'ephemeral'].includes(m.type)) return [{ json: { ignored: true, event: m.type } }];
    if (m.type === 'interactive' && m.interactive) {
      const r = m.interactive.button_reply || m.interactive.list_reply || {};
      out.messages = [{ ...m, type: 'text', text: { body: r.title || r.id || '' } }];
    } else if (m.type === 'button' && m.button) {
      out.messages = [{ ...m, type: 'text', text: { body: m.button.text || m.button.payload || '' } }];
    }
  }
  return [{ json: out }];
}

// Gupshup format (v2): { app, timestamp, type: 'message', payload: { id, source, type, payload, sender } }
if (b.type === 'message' && b.payload) {
  const p = b.payload;
  const inner = p.payload || {};
  let type = p.type;
  let text = '';
  if (type === 'text') text = inner.text || '';
  else if (['quick_reply', 'button_reply', 'list_reply'].includes(type)) {
    type = 'text';
    text = inner.title || inner.text || inner.postbackText || '';
  }
  const from = p.source || (p.sender || {}).phone || '';
  const msg = { from, id: p.id, timestamp: String(Math.floor((b.timestamp || Date.now()) / 1000)), type };
  if (type === 'text') msg.text = { body: text };
  return [{ json: {
    messaging_product: 'whatsapp',
    metadata: { phone_number_id: b.app || 'gupshup', display_phone_number: '' },
    contacts: [{ profile: { name: (p.sender || {}).name || '' }, wa_id: from }],
    messages: [msg],
  } }];
}

// Delivery statuses, user events, billing events: nothing to reply to.
return [{ json: { ignored: true, event: b.type || 'unknown' } }];
