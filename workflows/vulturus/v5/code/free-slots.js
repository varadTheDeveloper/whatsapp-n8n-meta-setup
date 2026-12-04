// Free Slots: the asked time is taken -> list the free 30-min visit slots for that day.
const f = $('Finalize Reply').first().json;
const OPEN = 10 * 60, CLOSE = 19 * 60, LEN = 30;
const date = String(f.start_iso).slice(0, 10);
const askMin = Number(String(f.start_iso).slice(11, 13)) * 60 + Number(String(f.start_iso).slice(14, 16));
const dayStart = new Date(date + 'T00:00:00+05:30').getTime();
const toMin = s => Math.max(0, Math.min(1440, Math.round((new Date(s).getTime() - dayStart) / 60000)));
const busy = $input.all().map(i => i.json).filter(e => e && e.start && e.status !== 'cancelled' && e.transparency !== 'transparent')
  .map(e => e.start.date ? [0, 1440] : [toMin(e.start.dateTime), toMin(e.end.dateTime)]);
const nowMin = Math.round((Date.now() - dayStart) / 60000);
const free = [];
for (let m = OPEN; m + LEN <= CLOSE; m += LEN) {
  if (m <= nowMin + 30) continue; // not in the past / too soon
  if (!busy.some(([a, b]) => m < b && m + LEN > a)) free.push(m);
}
const lab = m => ((Math.floor(m / 60) % 12) || 12) + (m % 60 ? ':' + String(m % 60).padStart(2, '0') : '') + (m >= 720 ? ' PM' : ' AM');
// show the free slots closest to what they asked first, then in time order
const shown = free.slice().sort((a, b) => Math.abs(a - askMin) - Math.abs(b - askMin)).slice(0, 8).sort((a, b) => a - b);
const lang = f.lang || 'en';
const LOC = { en: 'en-IN', hinglish: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };
const dl = new Date(date + 'T00:00:00Z').toLocaleDateString(LOC[lang] || 'en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const list = shown.map(lab).join(', ');
const T = {
  en: [`Sorry, *${lab(askMin)}* on ${dl} is already booked.`, `✅ Free slots that day: *${list}*\nReply with one of these times, or another day.`, `That day is fully booked 🙏 Please pick another day (visits 10 AM to 6:30 PM).`],
  hi: [`माफ़ कीजिए, ${dl} को *${lab(askMin)}* पहले से बुक है।`, `✅ उस दिन खाली समय: *${list}*\nइनमें से कोई समय या कोई और दिन बताइए।`, `उस दिन सारे स्लॉट बुक हैं 🙏 कृपया कोई और दिन चुनिए (विज़िट 10 AM से 6:30 PM)।`],
  mr: [`माफ करा, ${dl} रोजी *${lab(askMin)}* आधीच बुक आहे.`, `✅ त्या दिवशी मोकळ्या वेळा: *${list}*\nयापैकी एखादी वेळ किंवा दुसरा दिवस सांगा.`, `त्या दिवशी सर्व स्लॉट बुक आहेत 🙏 कृपया दुसरा दिवस निवडा (व्हिजिट 10 AM ते 6:30 PM).`],
  hinglish: [`Sorry, ${dl} ko *${lab(askMin)}* pehle se booked hai.`, `✅ Us din free slots: *${list}*\nInmein se koi time ya koi aur din batayein.`, `Us din saare slots booked hain 🙏 Please koi aur din choose karein (visits 10 AM se 6:30 PM).`]
};
const t = T[lang] || T.en;
const reply = t[0] + '\n' + (shown.length ? t[1] : t[2]);
const session = Object.assign({}, f.session_taken || f.session, { meeting_time: '' });
if (!shown.length) session.meeting_date = '';
return [{ json: { phone: f.phone, phone_number_id: f.phone_number_id, reply, image_url: '', session, confirmed: false, free_slots: shown.map(lab) } }];
