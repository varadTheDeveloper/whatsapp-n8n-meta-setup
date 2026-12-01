// Finalize Reply: use the AI broker's text when it is safe, keep listings and memory correct.
const b = $('Brain').first().json;
const out = JSON.parse(JSON.stringify(b));
let agent = '';
try { const a = $('Agent Reply (AI)').first().json; agent = String(a.text || a.output || '').trim(); } catch (e) { agent = ''; }
const clip = (t, n) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, n);
const unsafe = t => !t || t.length > 1500 || /\+?\d[\d\s-]{9,}\d/.test(t) || /\b(confirmed|booked|is booked|visit is fixed)\b|कन्फर्म|बुक हो गया|निश्चित झाली/i.test(t) || /\b(for rent|on rent|rental listing)\b/i.test(t) && !/only sell|don'?t do rent|no rent|sirf|फक्त|सिर्फ/i.test(t);
if (b.needs_agent && !unsafe(agent)) {
  let r = agent.replace(/\s*\(?\bID:?\s*VUL-[A-Z0-9]+\)?/gi, '').replace(/\bVUL-[A-Z0-9]+\b/g, '').replace(/[ \t]+\n/g, '\n'); // customers never see internal IDs
  if (b.list_block) {
    // keep only the AI's short intro; the real list (with IDs) is always appended by us
    const lines = r.split('\n'); const cut = lines.findIndex(l => /^\s*(\*|-|•)?\s*1[.)]\s/.test(l));
    if (cut >= 0) r = lines.slice(0, cut).join('\n');
    r = r.split('\n').filter(l => !/reply with (a|the) number|photos 1|नंबर .*भेज|number .*bhej/i.test(l)).join('\n').trim();
    if (!r) r = String(b.reply).replace(b.intro || '\u0000', '').trim().split('\n\n')[0];
    r = r + '\n\n' + b.list_block;
  }
  if (b.intro && !r.includes('Vulturus')) r = b.intro + '\n\n' + r;
  out.reply = r.slice(0, 3500);
  out.agent_used = true;
} else out.agent_used = false;
// memory: store what was really sent
if (!b.check_slot) {
  const said = b.history_note || out.reply;
  const turns = String(b.history_prev || '').split(' ## ').filter(Boolean);
  turns.push('U: ' + b.user_clip + ' | A: ' + clip(said, 350));
  out.session = Object.assign({}, b.session, { history: turns.join(' ## ') });
}
return [{ json: out }];
