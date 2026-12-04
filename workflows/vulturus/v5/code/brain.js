// Vulturus v5 – Brain: understands the customer (buy or rent), searches listings, moves bookings forward and
// prepares facts for the broker-style AI reply. Built into code/brain.js by tools/build-brain.js.
const OPEN = 10, CLOSE = 19, VISIT_MIN = 30, MARGIN = 0.15, MIN_SALE_PRICE = 500000, MEMORY_TURNS = 10;

const trig = $('WhatsApp Trigger').first().json;
const msg = (trig.messages || [])[0] || {};
const contact = (trig.contacts || [])[0] || {};
const phone = String(msg.from || '');
const text = String((msg.text && msg.text.body) || '').trim();
const low = text.toLowerCase();
const waName = (contact.profile && contact.profile.name) || '';
const row = $('Get Session').first().json || {};
let ai = {};
try { ai = ($('Understand Message (AI)').first().json || {}).output || {}; } catch (e) { ai = {}; }
const aiOk = !!ai.intent;
const all = $input.all().map(i => i.json).filter(r => r && r.listing_id);

// ---------- helpers ----------
const str = v => String(v == null ? '' : v).trim();
const num = v => { const n = Number(String(v == null ? '' : v).replace(/[^0-9.]/g, '')); return Number.isFinite(n) && n > 0 ? n : 0; };
const clean = v => str(v).replace(/[;|\n]/g, ',');
const norm = v => str(v).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const clip = (t, n) => str(t).replace(/\s+/g, ' ').slice(0, n);
const fmtPrice = p => !p ? 'Price on request' : p >= 1e7 ? '₹' + (p / 1e7).toFixed(2).replace(/\.?0+$/, '') + ' Cr' : p >= 1e5 ? '₹' + (p / 1e5).toFixed(1).replace(/\.0$/, '') + ' L' : '₹' + p.toLocaleString('en-IN');
const hhmm = mins => String(Math.floor(mins / 60) % 24).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
const hourLabel = h => ((h % 12) || 12) + (h >= 12 ? ' PM' : ' AM');
const timeLabel = t => { const p = t.split(':').map(Number); return ((p[0] % 12) || 12) + ':' + String(p[1]).padStart(2, '0') + (p[0] >= 12 ? ' PM' : ' AM'); };
const titleCase = s => s.replace(/\b\w/g, c => c.toUpperCase());

// ---------- session state ----------
const st = {
  phone,
  customer_name: str(row.customer_name),
  lang: str(row.lang) || 'en',
  last_intent: str(row.last_intent),
  budget_min: num(row.budget_min),
  budget_max: num(row.budget_max),
  bhk: num(row.bhk),
  locality: str(row.locality),
  locality_flexible: row.locality_flexible === true || String(row.locality_flexible) === 'true',
  property_type: str(row.property_type),
  furnishing: str(row.furnishing),
  shown: str(row.shown),
  selected_id: str(row.selected_id),
  meeting_date: str(row.meeting_date),
  meeting_time: str(row.meeting_time),
  booking_status: str(row.booking_status),
  history: str(row.history),
  deal: ['buy', 'rent'].includes(str(row.deal)) ? str(row.deal) : '',
  offer_amount: num(row.offer_amount),
  offer_listing: str(row.offer_listing),
  recent_ts: str((($('Loop Guard').first().json || {}).guard_save || {}).recent_ts),
  muted_until: num((($('Loop Guard').first().json || {}).guard_save || {}).muted_until),
  last_message_id: str(msg.id)
};
const prevIntent = st.last_intent;
const turns = st.history.split(' ## ').filter(Boolean);
const lastTurn = turns[turns.length - 1] || '';
const lastA = lastTurn.split(' | A: ')[1] || '';

// ---------- Pune areas ----------
const CITY_WIDE = ['pune', 'pune city', 'any', 'anywhere', 'all', 'all pune', 'whole pune', 'anywhere in pune'];
const ALIASES = { 'hinjawadi': 'hinjewadi', 'hinjwadi': 'hinjewadi', 'vimannagar': 'viman nagar', 'kalyaninagar': 'kalyani nagar', 'kp': 'koregaon park', 'karvenagar': 'karve nagar', 'pimplesaudagar': 'pimple saudagar', 'pimple saudagaar': 'pimple saudagar', 'magarpatta city': 'magarpatta', 'baner road': 'baner', 'balewadi high street': 'balewadi', 'kharadi bypass': 'kharadi', 'wadgaonsheri': 'wadgaon sheri', 'shivajinagar': 'shivaji nagar', 'kothrud depot': 'kothrud', 'kothurd': 'kothrud', 'kothurud': 'kothrud', 'kotrud': 'kothrud', 'erandvane': 'erandwane', 'hadpsar': 'hadapsar', 'wakkad': 'wakad', 'baaner': 'baner' };
const NEARBY = {
  'baner': ['balewadi', 'aundh', 'pashan', 'sus', 'mahalunge', 'bavdhan'],
  'balewadi': ['baner', 'mahalunge', 'aundh', 'wakad'],
  'aundh': ['baner', 'pashan', 'bopodi', 'sangvi', 'balewadi'],
  'wakad': ['tathawade', 'punawale', 'ravet', 'thergaon', 'hinjewadi', 'pimple saudagar', 'pimple nilakh'],
  'hinjewadi': ['wakad', 'maan', 'marunji', 'tathawade', 'punawale'],
  'kothrud': ['karve nagar', 'warje', 'erandwane', 'bavdhan', 'paud road'],
  'erandwane': ['kothrud', 'deccan', 'prabhat road', 'karve nagar'],
  'karve nagar': ['kothrud', 'warje', 'erandwane'],
  'kharadi': ['viman nagar', 'wagholi', 'chandan nagar', 'mundhwa', 'wadgaon sheri'],
  'viman nagar': ['kalyani nagar', 'kharadi', 'lohegaon', 'yerawada', 'wadgaon sheri'],
  'kalyani nagar': ['viman nagar', 'koregaon park', 'yerawada'],
  'koregaon park': ['kalyani nagar', 'mundhwa', 'ghorpadi'],
  'hadapsar': ['magarpatta', 'mundhwa', 'amanora', 'fursungi', 'wanowrie', 'ghorpadi'],
  'ghorpadi': ['koregaon park', 'mundhwa', 'hadapsar', 'wanowrie'],
  'pimple saudagar': ['pimple nilakh', 'wakad', 'rahatani', 'pimple gurav']
};
const canonLoc = v => { let n = ' ' + norm(v).replace(/ pune$/, '').replace(/\bphase \d+\b/g, ' ').replace(/\s+/g, ' ').trim() + ' '; for (const k in ALIASES) n = n.split(' ' + k + ' ').join(' ' + ALIASES[k] + ' '); return n.trim(); };
const KNOWN_AREAS = [...new Set([...Object.keys(NEARBY), ...Object.values(NEARBY).flat(), ...Object.values(ALIASES), ...all.map(r => canonLoc(r.locality)).filter(x => x && x.length >= 4)])].sort((a, b) => b.length - a.length);
const listingText = r => ' ' + canonLoc([r.locality, r.title, r.address].join(' ')) + ' ';
const inArea = (r, w) => !!w && listingText(r).includes(' ' + w + ' ');
const areaInText = () => { const t = ' ' + canonLoc(text) + ' '; return KNOWN_AREAS.find(a => t.includes(' ' + a + ' ')) || ''; };
const canonFurn = v => { const n = norm(v); if (!n) return ''; if (n.includes('unfurnish') || /^un /.test(n) || n === 'bare') return 'unfurnished'; if (n.includes('semi')) return 'semi-furnished'; if (n.includes('furnish')) return 'furnished'; return n; };
const canonType = v => { const n = norm(v); if (!n) return ''; if (/flat|apartment|apt|bhk/.test(n)) return 'apartment'; if (/villa|bungalow|row ?house|independent house/.test(n)) return 'villa'; if (/plot|land/.test(n)) return 'plot'; if (/commercial|office|shop/.test(n)) return 'commercial'; return n; };

// ---------- apply what the customer said ----------
if (['en', 'hi', 'mr', 'hinglish'].includes(ai.lang)) st.lang = ai.lang;
const lang = st.lang;
if (ai.reset === true || /\b(start over|start again|new search|reset|forget (it|everything|previous))\b/i.test(text)) Object.assign(st, { budget_min: 0, budget_max: 0, bhk: 0, locality: '', locality_flexible: false, property_type: '', furnishing: '', shown: '', selected_id: '', booking_status: '', offer_amount: 0, offer_listing: '', deal: '' });

// area: words in the message first, then the AI
const txtArea = areaInText();
const workCtx = /\b(office|work|working|job|company|college|school|commute|kaam)\b/i.test(text) && !/\b(flat|home|house|bhk|property|buy|ghar)\b[^.?!]{0,20}\b(in|at|mein)\b/i.test(text); // 'my office is in Hinjewadi' is not a search area
if (txtArea && !workCtx) st.locality = titleCase(txtArea);
else if (!txtArea && !workCtx && str(ai.locality) && canonLoc(ai.locality) !== canonLoc(st.locality)) st.locality = str(ai.locality);
if (/\b(anywhere|any area|any location|kahin bhi|kahi bhi|kuthehi)\b|कहीं भी|कुठेही/i.test(text)) { st.locality = ''; st.locality_flexible = true; }
// type / furnishing: only when the customer mentions them
if (/flat|apartment|villa|bungalow|row ?house|plot|land|office space|shop for sale|showroom|commercial|फ्लॅट|फ्लैट|बंगला|प्लॉट/i.test(text)) { const t = canonType(ai.property_type) || canonType(text); if (t) st.property_type = t; }
if (/furnish|फर्निश/i.test(text)) { const f = canonFurn(ai.furnishing) || canonFurn(text); if (f) st.furnishing = f; }
else if (/\b(any|doesn'?t matter|no preference)\b.*furnish/i.test(text)) st.furnishing = '';

// rent requests (we only sell)
// buy or rent? (words in the message win; the AI is only a fallback)
const RENT_RE = /\b(rent|rental|rentals|renting|on rent|for rent|lease|leasing|kiraye?|kiraya|bhade|bhaade|bhadyane|pg|paying guest|tenant)\b|किराय|भाड्या|भाडे|भाड्याने/i;
const BUY_RE = /\b(buy|buying|purchase|purchasing|kharid\w*|khareed\w*|own a|resale|for sale|invest\w*|vikat)\b|खरीद|ख़रीद|विकत|घ्यायच/i;
const saysRent = RENT_RE.test(text), saysBuy = BUY_RE.test(text);
const dealBefore = st.deal;
if (saysRent && !saysBuy) st.deal = 'rent'; else if (saysBuy && !saysRent) st.deal = 'buy'; else if (!st.deal && ['buy', 'rent'].includes(ai.deal)) st.deal = ai.deal;
if (dealBefore && st.deal !== dealBefore) Object.assign(st, { budget_min: 0, budget_max: 0, offer_amount: 0, offer_listing: '', selected_id: '' }); // switched buy<->rent: old budget no longer fits

// budget (sales only)
const toInr = (n, u) => { const x = Number(String(n).replace(/,/g, '')); if (!x) return 0; u = String(u || '').toLowerCase();
  if (/^(crores?|cr|c|करोड़|करोड|कोटी)$/.test(u)) return Math.round(x * 1e7);
  if (/^(lakhs?|lacs?|lac|lk|l|लाख)$/.test(u)) return Math.round(x * 1e5);
  if (/^(k|thousand|हजार|हज़ार)$/.test(u)) return Math.round(x * 1e3);
  return Math.round(x); };
const UNIT = '(crores?|cr|c|lakhs?|lacs?|lac|lk|l|k|thousand|हजार|हज़ार|लाख|करोड़|करोड|कोटी)';
const amts = [];
const rangeRe = new RegExp('(\\d+(?:\\.\\d+)?)\\s*(?:-|–|to|se)\\s*(\\d+(?:\\.\\d+)?)\\s*' + UNIT + '(?![a-z])', 'gi');
let rg; while ((rg = rangeRe.exec(text))) amts.push(toInr(rg[1], rg[3]), toInr(rg[2], rg[3]));
const amtRe = new RegExp('(\\d+(?:[.,]\\d+)?)\\s*' + UNIT + '(?![a-z])', 'gi');
let am; while ((am = amtRe.exec(text))) { const v = toInr(am[1], am[2]); if (v) amts.push(v); }
(text.replace(/,/g, '').replace(new RegExp('(\\d+(?:\\.\\d+)?)\\s*' + UNIT + '(?![a-z])', 'gi'), ' ').match(/(?<![\d:+.])\d{5,9}(?![\d:.a-z])/gi) || []).forEach(n => amts.push(Number(n)));
const bw = text.match(/\b(?:under|below|upto|up to|within|max(?:imum)?|budget(?: is| of)?|around|approx|less than|tak|till|offer|pay|give)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)(?!\s*(?:bhk|rk|bed|sq|am|pm|\d|cr|c|l|k|lakh|lac|crore|thousand|%))/i);
if (!amts.length && bw) { const n = Number(bw[1]); amts.push(st.deal === 'rent' ? (n < 1000 ? n * 1e3 : n) : (n < 10 ? n * 1e7 : n < 1000 ? n * 1e5 : n)); }
const offerWords = /\b(offer|can pay|can do|can you do|could you do|will you take|would you accept|can give|i'?ll pay|will pay|ready to pay|final price|best price|negotiat\w*|discount|reduce|kam kar\w*|kam ho|last price|lowest|chalega kya)\b|कम कर|ऑफर|किंमत कमी|फायनल/i;
const askedOffer = /best offer|your offer|offer for|ऑफर|ofer/i.test(lastA);
let budgetIssue = 0, offerAmt = 0;
if (amts.length) {
  const hi = Math.max(...amts), lo = Math.min(...amts);
  const isOffer = (offerWords.test(text) || askedOffer) && !/budget|बजेट/i.test(text) && (st.selected_id || st.shown);
  if (!st.deal && !isOffer && hi >= 2000 && hi < MIN_SALE_PRICE) st.deal = 'rent'; // "2 BHK under 25k" = monthly rent
  const ok = st.deal === 'rent' ? (v => v >= 2000 && v < MIN_SALE_PRICE) : (v => v >= MIN_SALE_PRICE && v <= 300000000);
  if (isOffer && ok(hi)) offerAmt = hi;
  else if (!ok(hi) || (amts.length > 1 && !ok(lo))) budgetIssue = hi;
  else if (amts.length > 1 && lo !== hi) { st.budget_min = lo; st.budget_max = hi; }
  else if (/\b(above|over|more than|minimum|min|at least|starting|from)\b|se upar|se zyada|पेक्षा जास्त|से ऊपर|से ज्यादा/i.test(text)) { st.budget_min = hi; st.budget_max = 0; }
  else { st.budget_max = hi; st.budget_min = 0; }
}
if (st.budget_min && st.budget_max && st.budget_min >= st.budget_max) st.budget_min = 0;
const bm = low.match(/(\d)\s*(?:bhk|b\.h\.k|bedroom|bed|rk)/);
if (bm) st.bhk = /rk/.test(bm[0]) ? 1 : Number(bm[1]);
else if (num(ai.bhk) && num(ai.bhk) <= 6 && /bhk|bedroom|\brk\b|बीएचके/i.test(text)) st.bhk = num(ai.bhk);
if (ai.locality_flexible === 'yes') st.locality_flexible = true; else if (ai.locality_flexible === 'no') st.locality_flexible = false;
if (str(ai.name)) st.customer_name = str(ai.name);
if (!st.customer_name) st.customer_name = waName;
if (/^\d{4}-\d{2}-\d{2}$/.test(str(ai.meeting_date))) st.meeting_date = str(ai.meeting_date);
const tm = str(ai.meeting_time).match(/^(\d{1,2}):(\d{2})$/);
if (tm) st.meeting_time = tm[1].padStart(2, '0') + ':' + tm[2];

// ---------- which listing are they talking about? ----------
const shownList = st.shown.split(';').filter(Boolean).map(x => { const p = x.split('|'); return { n: Number(p[0]), id: p[1], title: p[2] }; });
const typedId = (text.match(/\bVUL-[A-Z0-9]{4,12}\b/i) || [])[0];
const numInText = (text.match(/(?:^|\b(?:no\.?|number|option|#|photos?|pics?|pictures?|images?|फोटो)\s*)([1-9])\b/i) || [])[1];
const forN = (text.match(/\bfor\s*(?:no\.?|number|option|#)?\s*([1-9])(?![\d.]|\s*(?:cr|l|k|lakh|lac|crore|bhk))/i) || [])[1];
const pickN = num(ai.pick) || num(numInText) || num(forN);
const picked = shownList.find(x => x.n === pickN);
if (typedId) st.selected_id = typedId.toUpperCase();
else if (picked) st.selected_id = picked.id;
else if (/^VUL-/i.test(str(ai.listing_id))) st.selected_id = str(ai.listing_id).toUpperCase();

// ---------- intent ----------
let intent = ['property_search', 'book_visit', 'general_chat'].includes(ai.intent) ? ai.intent : 'general_chat';
const yesWord = text.length <= 30 && /^\s*(ok(ay)?|okk+|k|yes+|yeah|yep|ya|yup|sure|fine|done|chalega|chalenge|chalel|haan?|han|ho|hmm+|👍|हो|हाँ|हां|ठीक|चलेगा|चालेल)\b/i.test(text);
const askedNearby = /nearby|paas ke|पास के|जवळ/i.test(lastA);
const bare = text.match(/^\s*(?:no\.?|number|option|#)?\s*([1-9])\s*$/i);
const photoAsk = /\b(photos?|pics?|pictures?|images?|snaps?)\b|फोटो|फ़ोटो|चित्र/i.test(text);
const timeWords = /\b(today|tomorrow|tmrw|tomorow|tommorow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend|\d{1,2}\s*(am|pm)|\d{1,2}:\d{2}|morning|evening|afternoon|kal|aaj|parso)\b|उद्या|आज|कल|परसों|शनिवार|रविवार|सकाळी|संध्याकाळी|शाम|सुबह/i;
const visitWords = /\b(visit|see (it|the|this)|site|book|schedule|appointment|meet)\b|विज़िट|व्हिजिट|भेट/i;
if (/\b(human|agent|real person|customer care|executive|talk to (a )?(person|someone|human)|call me|speak to)\b|बात कराओ|कॉल करो|फोन करा|फोन करो/i.test(text)) intent = 'human';
else if (offerAmt) intent = 'offer';
else if (budgetIssue && prevIntent !== 'budget_check') intent = 'budget_check';
else if (photoAsk) intent = 'photos';
else if (askedNearby && yesWord) { st.locality_flexible = true; intent = 'property_search'; }
else if (bare && picked) intent = 'book_visit';
else if (typedId && !photoAsk) intent = 'book_visit';
else if (st.booking_status === 'in_progress' && st.selected_id && intent !== 'property_search' && (str(ai.meeting_date) || str(ai.meeting_time) || str(ai.name) || timeWords.test(text))) intent = 'book_visit';
else if (yesWord && shownList.length && prevIntent === 'property_search') intent = 'pick_prompt';
else if (intent === 'general_chat' && (amts.length || bm || txtArea)) intent = 'property_search';
else if (intent === 'general_chat' && visitWords.test(text) && st.selected_id) intent = 'book_visit';
if (workCtx && !amts.length && !bm && intent === 'property_search') intent = 'general_chat';
if (intent === 'property_search' && st.booking_status === 'in_progress') st.booking_status = '';
// buy or rent first: ask with two buttons before showing homes
const greeting = /^\s*(hi+|hii+|hello+|hey+|helo|namaste|namaskar|good (morning|afternoon|evening))\b/i.test(text);
if (st.deal !== dealBefore && intent === 'general_chat') intent = 'property_search';
if (prevIntent === 'ask_deal' && st.deal && ['general_chat', 'pick_prompt'].includes(intent)) intent = 'property_search';
if (!st.deal && (intent === 'property_search' || intent === 'pick_prompt' || (intent === 'general_chat' && (greeting || !str(row.history))))) intent = 'ask_deal';
st.last_intent = intent;
const T = {
  en: {
    ask_criteria: 'Happy to help you find a home in Pune! 🏡 Tell me your *budget*, *BHK* and *preferred area*, e.g. "2 BHK in Baner under 90 lakh".',
    head_exact: '🏡 Options for *{crit}*:',
    head_nearby: 'Nothing in {loc} right now, but these are nearby 📍',
    head_closest: 'No exact match for *{crit}*, but these are close:',
    footer: 'Reply with the number (e.g. *1*) to book a free site visit.',
    none: 'Sorry, nothing matches *{crit}* right now. Want to change the budget, BHK or area?',
    none_nearby: 'Sorry, nothing in {loc} matches *{crit}* right now. Are nearby areas like {near} okay?',
    book_which: 'Which property would you like to visit? Reply with its number from the list (e.g. *1*).',
    book_need_search: 'Sure! First tell me what you are looking for (budget, BHK, area) and I will show you options to visit.',
    book_unavailable: 'Sorry, *{title}* is no longer available. Want me to show similar options?',
    book_ask: 'Great choice: *{title}* ({loc}) 👍\nPlease share {missing}. Visits run daily {open} to {close}.',
    m_date: 'the visit date', m_time: 'a time', m_name: 'your name', and: ' and ',
    book_past: 'That time has already passed. Please pick a future date and time.',
    book_hours: 'Visits run {open} to {close}, so the last visit starts at *6:30 PM*. Please pick a time like 6:30 PM or earlier.',
    slot_taken: 'Sorry, {date} at {time} is already booked. Could you pick another time between {open} and {close}?',
    confirmed: '✅ *Site visit confirmed!*\n\n🏠 {title}\n📍 {loc}\n👤 {name}\n📅 {date}\n⏰ {time}\n\n{broker_line}Reply here to reschedule or to see more options.',
    broker_line: 'Our broker *{broker}* will meet you there.{phone}\n',
    pune: 'Pune'
  },
  hi: {
    ask_criteria: 'पुणे में घर ढूँढने में खुशी से मदद करूँगा! 🏡 अपना *बजट*, *BHK* और *पसंदीदा इलाका* बताइए, जैसे "बानेर में 2 BHK, 90 लाख तक"।',
    head_exact: '🏡 *{crit}* के लिए विकल्प:',
    head_nearby: '{loc} में अभी कुछ नहीं है, पर ये पास के इलाकों में हैं 📍',
    head_closest: '*{crit}* का बिल्कुल सही मैच नहीं मिला, पर ये करीब हैं:',
    footer: 'फ्री साइट विज़िट बुक करने के लिए नंबर भेजिए (जैसे *1*)।',
    none: 'माफ़ कीजिए, *{crit}* के लिए अभी कुछ नहीं मिला। बजट, BHK या इलाका बदलें?',
    none_nearby: 'माफ़ कीजिए, {loc} में *{crit}* के लिए अभी कुछ नहीं है। क्या {near} जैसे पास के इलाके चलेंगे?',
    book_which: 'आप कौन-सी प्रॉपर्टी देखना चाहेंगे? लिस्ट से उसका नंबर भेजिए (जैसे *1*)।',
    book_need_search: 'ज़रूर! पहले बताइए आप क्या ढूँढ रहे हैं (बजट, BHK, इलाका), फिर मैं विज़िट के लिए विकल्प दिखाऊँगा।',
    book_unavailable: 'माफ़ कीजिए, *{title}* अब उपलब्ध नहीं है। क्या मैं मिलते-जुलते विकल्प दिखाऊँ?',
    book_ask: 'बढ़िया पसंद: *{title}* ({loc}) 👍\nकृपया {missing} बताइए। विज़िट रोज़ {open} से {close} के बीच होती हैं।',
    m_date: 'विज़िट की तारीख', m_time: 'समय', m_name: 'आपका नाम', and: ' और ',
    book_past: 'यह समय निकल चुका है। कृपया आगे की कोई तारीख और समय चुनिए।',
    book_hours: 'विज़िट {open} से {close} तक होती हैं, आखिरी विज़िट *6:30 PM* पर शुरू होती है। कृपया 6:30 PM या उससे पहले का समय चुनिए।',
    slot_taken: 'माफ़ कीजिए, {date} को {time} पहले से बुक है। क्या {open} से {close} के बीच कोई और समय चलेगा?',
    confirmed: '✅ *साइट विज़िट कन्फर्म!*\n\n🏠 {title}\n📍 {loc}\n👤 {name}\n📅 {date}\n⏰ {time}\n\n{broker_line}समय बदलना हो या और विकल्प देखने हों तो यहीं मैसेज करें।',
    broker_line: 'हमारे ब्रोकर *{broker}* आपसे वहीं मिलेंगे।{phone}\n',
    pune: 'पुणे'
  },
  mr: {
    ask_criteria: 'पुण्यात घर शोधायला नक्की मदत करेन! 🏡 तुमचे *बजेट*, *BHK* आणि *आवडता भाग* सांगा, उदा. "बाणेरमध्ये 2 BHK, 90 लाखांपर्यंत".',
    head_exact: '🏡 *{crit}* साठी पर्याय:',
    head_nearby: '{loc} मध्ये सध्या काही नाही, पण हे जवळच्या भागात आहेत 📍',
    head_closest: '*{crit}* साठी अचूक जुळणी नाही, पण हे जवळचे पर्याय आहेत:',
    footer: 'मोफत साइट व्हिजिट बुक करण्यासाठी नंबर पाठवा (उदा. *1*).',
    none: 'माफ करा, *{crit}* साठी सध्या काही नाही. बजेट, BHK किंवा भाग बदलूया का?',
    none_nearby: 'माफ करा, {loc} मध्ये *{crit}* साठी सध्या काही नाही. {near} सारखे जवळचे भाग चालतील का?',
    book_which: 'तुम्हाला कोणती प्रॉपर्टी पाहायची आहे? यादीतील नंबर पाठवा (उदा. *1*).',
    book_need_search: 'नक्की! आधी सांगा तुम्ही काय शोधत आहात (बजेट, BHK, भाग), मग मी व्हिजिटसाठी पर्याय दाखवेन.',
    book_unavailable: 'माफ करा, *{title}* आता उपलब्ध नाही. सारखे पर्याय दाखवू का?',
    book_ask: 'छान निवड: *{title}* ({loc}) 👍\nकृपया {missing} सांगा. व्हिजिट रोज {open} ते {close} दरम्यान होतात.',
    m_date: 'भेटीची तारीख', m_time: 'वेळ', m_name: 'तुमचे नाव', and: ' आणि ',
    book_past: 'ही वेळ आधीच गेली आहे. कृपया पुढची तारीख आणि वेळ निवडा.',
    book_hours: 'व्हिजिट {open} ते {close} दरम्यान होतात, शेवटची व्हिजिट *6:30 PM* ला सुरू होते. कृपया 6:30 PM किंवा त्याआधीची वेळ निवडा.',
    slot_taken: 'माफ करा, {date} रोजी {time} आधीच बुक आहे. {open} ते {close} दरम्यान दुसरी वेळ चालेल का?',
    confirmed: '✅ *साइट व्हिजिट निश्चित!*\n\n🏠 {title}\n📍 {loc}\n👤 {name}\n📅 {date}\n⏰ {time}\n\n{broker_line}वेळ बदलायची असेल किंवा आणखी पर्याय हवे असतील तर इथेच मेसेज करा.',
    broker_line: 'आमचे ब्रोकर *{broker}* तुम्हाला तिथे भेटतील.{phone}\n',
    pune: 'पुणे'
  },
  hinglish: {
    ask_criteria: 'Pune mein ghar dhoondhne mein zaroor help karunga! 🏡 Apna *budget*, *BHK* aur *preferred area* batayein, jaise "Baner mein 2 BHK, 90 lakh tak".',
    head_exact: '🏡 *{crit}* ke liye options:',
    head_nearby: '{loc} mein abhi kuch nahi hai, par ye paas ke areas mein hain 📍',
    head_closest: '*{crit}* ka exact match nahi mila, par ye close options hain:',
    footer: 'Free site visit book karne ke liye number bhejiye (jaise *1*).',
    none: 'Sorry, *{crit}* ke liye abhi kuch nahi mila. Budget, BHK ya area change karein?',
    none_nearby: 'Sorry, {loc} mein *{crit}* ke liye abhi kuch nahi hai. Kya {near} jaise paas ke areas chalenge?',
    book_which: 'Aap kaunsi property dekhna chahenge? List se uska number bhejiye (jaise *1*).',
    book_need_search: 'Zaroor! Pehle bataiye aap kya dhoondh rahe hain (budget, BHK, area), phir main visit ke liye options dikhata hoon.',
    book_unavailable: 'Sorry, *{title}* ab available nahi hai. Kya main similar options dikhaun?',
    book_ask: 'Badhiya choice: *{title}* ({loc}) 👍\nPlease {missing} batayein. Visits roz {open} se {close} ke beech hoti hain.',
    m_date: 'visit ki date', m_time: 'time', m_name: 'aapka naam', and: ' aur ',
    book_past: 'Ye time nikal chuka hai. Please aage ki koi date aur time choose karein.',
    book_hours: 'Visits {open} se {close} tak hoti hain, last visit *6:30 PM* pe start hoti hai. Please 6:30 PM ya usse pehle ka time choose karein.',
    slot_taken: 'Sorry, {date} ko {time} pehle se booked hai. Kya {open} se {close} ke beech koi aur time chalega?',
    confirmed: '✅ *Site visit confirmed!*\n\n🏠 {title}\n📍 {loc}\n👤 {name}\n📅 {date}\n⏰ {time}\n\n{broker_line}Time change karna ho ya aur options dekhne hon to yahin message karein.',
    broker_line: 'Hamare broker *{broker}* aapse wahin milenge.{phone}\n',
    pune: 'Pune'
  }
};

// ---------- texts (sales only) ----------
const EXTRA = {
  en: {
    ask_deal: "Are you looking to *buy* a home or *rent* one? 🏡 Tap a button below 👇",
    btn_buy: "🏠 Buy",
    btn_rent: "🔑 Rent",
    ask_criteria: "Great, let's find you a home to *buy* in Pune! 🏡 Tell me your *budget*, *BHK* and *area*, e.g. \"2 BHK in Baner under 90 lakh\".",
    ask_criteria_rent: "Great, let's find you a home on *rent* in Pune! 🔑 Tell me your *monthly budget*, *BHK* and *area*, e.g. \"2 BHK in Baner under 25k\".",
    budget_check: "Just checking: did you mean *{amt}*? For buying, type the total price like *80 lakh* or *1.2 crore*; for renting, the monthly rent like *25k*.",
    per_month: "/month",
    deposit: "Deposit",
    for_rent: "for rent",
    to_buy: "to buy",
    head_exact: '🏡 Options for *{crit}*:',
    head_stretch: 'Closest to *{crit}* (a few are slightly above budget, owners may consider offers):',
    head_nearby: 'Nothing in {loc} right now, but these are close by 📍',
    head_closest: 'No exact match for *{crit}* yet, but these are the closest available:',
    footer: 'Reply with a number (e.g. *1*) for a free site visit, *photos 1* for pictures, or ask me anything about them.',
    none: 'Right now we have no homes listed that fit *{crit}*. New listings come in every week. Shall I note your requirement and message you when one comes in?',
    book_ask: 'Great choice: *{title}* ({loc}) 👍\nPlease share {missing} for your free site visit (daily {open} to {close}).\nExample: *Saturday 5 pm*',
    human: 'Sure 🙏 A person from our team will reply to you here shortly. Meanwhile, you can keep sharing what you are looking for.',
    intro: '👋 I am *Vulturus*, an automated property assistant for Pune. Type *human* anytime to talk to a person.',
    photos_which: 'Sure! Which property would you like photos of? Reply like *photos 1*.',
    photos_send: '📸 *{title}* ({loc})\n{price}\nLike it? Reply *visit* to book a free site visit.',
    photos_none: 'Photos for *{title}* aren\'t uploaded yet 🙏 I\'ve noted your request. The best way to see it is a free site visit; want me to book one?',
    offer_ack: 'Noted 👍 Your offer of *{amt}* for *{title}* (listed at {price}). I\'ll put it to the owner. Offers usually get the best response after a site visit; shall I book one?',
    offer_which: 'Which property is this offer for? Reply with its number, e.g. *1*.',
    price_request: 'Price on request',
    above: '~{pct}% above budget, owner may consider offers',
    pick_prompt: 'Which one do you like? Reply with its number (e.g. *1*) and I\'ll set up a free site visit.'
  },
  hi: {
    ask_deal: "आप घर *खरीदना* चाहते हैं या *किराए* पर लेना? 🏡 नीचे बटन दबाइए 👇",
    btn_buy: "🏠 खरीदना",
    btn_rent: "🔑 किराया",
    ask_criteria: "बढ़िया, पुणे में *खरीदने* के लिए घर ढूँढते हैं! 🏡 बताइए आपका *बजट*, *BHK* और *इलाका*, जैसे: \"बानेर में 2 BHK, 90 लाख तक\"।",
    ask_criteria_rent: "बढ़िया, पुणे में *किराए* का घर ढूँढते हैं! 🔑 बताइए आपका *महीने का बजट*, *BHK* और *इलाका*, जैसे: \"बानेर में 2 BHK, 25 हज़ार तक\"।",
    budget_check: "एक बार पक्का कर लूँ: क्या आपका मतलब *{amt}* है? खरीदने के लिए पूरी कीमत लिखें (*80 लाख*), किराए के लिए महीने का किराया (*25 हज़ार*)।",
    per_month: "/महीना",
    deposit: "डिपॉज़िट",
    for_rent: "किराए पर",
    to_buy: "खरीदने के लिए",
    head_stretch: '*{crit}* के सबसे करीब (कुछ बजट से थोड़े ऊपर हैं, मालिक ऑफ़र पर विचार कर सकते हैं):',
    head_nearby: '{loc} में अभी कुछ नहीं है, लेकिन ये पास में हैं 📍',
    head_closest: '*{crit}* के लिए बिल्कुल सही मैच अभी नहीं है, पर ये सबसे करीब हैं:',
    footer: 'फ्री साइट विज़िट के लिए नंबर (जैसे *1*) भेजें, फोटो के लिए *photos 1*, या कुछ भी पूछिए।',
    none: 'अभी *{crit}* के लिए कोई घर लिस्टेड नहीं है। हर हफ्ते नई लिस्टिंग आती हैं। क्या मैं आपकी ज़रूरत नोट कर लूँ और नई आने पर बताऊँ?',
    human: 'ज़रूर 🙏 हमारी टीम का कोई व्यक्ति जल्द ही यहीं आपको जवाब देगा।',
    intro: '👋 मैं *Vulturus* हूँ, पुणे के लिए एक ऑटोमेटेड प्रॉपर्टी असिस्टेंट। किसी व्यक्ति से बात करने के लिए कभी भी *human* लिखें।',
    photos_which: 'ज़रूर! किस प्रॉपर्टी की फोटो चाहिए? ऐसे लिखें: *photos 1*।',
    photos_send: '📸 *{title}* ({loc})\n{price}\nपसंद आया? फ्री साइट विज़िट के लिए *visit* लिखें।',
    photos_none: '*{title}* की फोटो अभी अपलोड नहीं हुई हैं 🙏 आपकी रिक्वेस्ट नोट कर ली है। देखने का सबसे अच्छा तरीका फ्री साइट विज़िट है, बुक कर दूँ?',
    offer_ack: 'नोट कर लिया 👍 *{title}* (लिस्टेड {price}) के लिए आपका ऑफ़र *{amt}*। मैं इसे मालिक तक पहुँचाऊँगा। साइट विज़िट के बाद ऑफ़र पर सबसे अच्छा जवाब मिलता है, विज़िट बुक करूँ?',
    offer_which: 'यह ऑफ़र किस प्रॉपर्टी के लिए है? उसका नंबर भेजें, जैसे *1*।',
    price_request: 'कीमत पूछने पर',
    above: 'बजट से ~{pct}% ऊपर, मालिक ऑफ़र पर विचार कर सकते हैं',
    pick_prompt: 'कौन सा पसंद आया? उसका नंबर (जैसे *1*) भेजें, मैं फ्री साइट विज़िट तय कर दूँगा।'
  },
  mr: {
    ask_deal: "तुम्हाला घर *विकत* घ्यायचे आहे की *भाड्याने*? 🏡 खालील बटण दाबा 👇",
    btn_buy: "🏠 विकत",
    btn_rent: "🔑 भाड्याने",
    ask_criteria: "छान, पुण्यात *विकत* घेण्यासाठी घर शोधूया! 🏡 तुमचे *बजेट*, *BHK* आणि *भाग* सांगा, उदा. \"बाणेरमध्ये 2 BHK, 90 लाखांपर्यंत\".",
    ask_criteria_rent: "छान, पुण्यात *भाड्याने* घर शोधूया! 🔑 तुमचे *महिन्याचे बजेट*, *BHK* आणि *भाग* सांगा, उदा. \"बाणेरमध्ये 2 BHK, 25 हजारपर्यंत\".",
    budget_check: "एकदा खात्री करतो: तुम्हाला *{amt}* म्हणायचे आहे का? विकत घेण्यासाठी एकूण किंमत लिहा (*80 लाख*), भाड्यासाठी महिन्याचे भाडे (*25 हजार*).",
    per_month: "/महिना",
    deposit: "डिपॉझिट",
    for_rent: "भाड्याने",
    to_buy: "विकत",
    head_stretch: '*{crit}* च्या सर्वात जवळचे (काही बजेटपेक्षा थोडे जास्त आहेत, मालक ऑफरचा विचार करू शकतात):',
    head_nearby: '{loc} मध्ये सध्या काही नाही, पण हे जवळ आहेत 📍',
    head_closest: '*{crit}* साठी अचूक जुळणारे सध्या नाही, पण हे सर्वात जवळचे आहेत:',
    footer: 'मोफत साइट व्हिजिटसाठी नंबर (उदा. *1*) पाठवा, फोटोसाठी *photos 1*, किंवा काहीही विचारा.',
    none: 'सध्या *{crit}* साठी एकही घर लिस्ट केलेले नाही. दर आठवड्याला नवीन लिस्टिंग येतात. तुमची गरज नोंदवून नवीन आल्यावर कळवू का?',
    human: 'नक्की 🙏 आमच्या टीममधील कोणीतरी लवकरच इथे तुम्हाला उत्तर देईल.',
    intro: '👋 मी *Vulturus*, पुण्यासाठी एक ऑटोमेटेड प्रॉपर्टी असिस्टंट. व्यक्तीशी बोलण्यासाठी कधीही *human* लिहा.',
    photos_which: 'नक्की! कोणत्या प्रॉपर्टीचे फोटो हवे आहेत? असे लिहा: *photos 1*.',
    photos_send: '📸 *{title}* ({loc})\n{price}\nआवडले? मोफत साइट व्हिजिटसाठी *visit* लिहा.',
    photos_none: '*{title}* चे फोटो अजून अपलोड झालेले नाहीत 🙏 तुमची विनंती नोंदवली आहे. पाहण्याचा सर्वोत्तम मार्ग म्हणजे मोफत साइट व्हिजिट, बुक करू का?',
    offer_ack: 'नोंद केली 👍 *{title}* (लिस्टेड {price}) साठी तुमची ऑफर *{amt}*. मी ती मालकांपर्यंत पोहोचवतो. साइट व्हिजिटनंतर ऑफरला सर्वात चांगला प्रतिसाद मिळतो, व्हिजिट बुक करू का?',
    offer_which: 'ही ऑफर कोणत्या प्रॉपर्टीसाठी आहे? त्याचा नंबर पाठवा, उदा. *1*.',
    price_request: 'किंमत विचारल्यावर',
    above: 'बजेटपेक्षा ~{pct}% जास्त, मालक ऑफरचा विचार करू शकतात',
    pick_prompt: 'कोणते आवडले? त्याचा नंबर (उदा. *1*) पाठवा, मी मोफत साइट व्हिजिट ठरवतो.'
  },
  hinglish: {
    ask_deal: "Aap ghar *kharidna* chahte hain ya *rent* pe lena? 🏡 Neeche button dabaiye 👇",
    btn_buy: "🏠 Buy",
    btn_rent: "🔑 Rent",
    ask_criteria: "Badhiya, Pune mein *kharidne* ke liye ghar dhoondhte hain! 🏡 Apna *budget*, *BHK* aur *area* batayein, jaise: \"Baner mein 2 BHK, 90 lakh tak\".",
    ask_criteria_rent: "Badhiya, Pune mein *rent* pe ghar dhoondhte hain! 🔑 Apna *monthly budget*, *BHK* aur *area* batayein, jaise: \"Baner mein 2 BHK, 25k tak\".",
    budget_check: "Ek baar confirm kar loon: kya aapka matlab *{amt}* hai? Kharidne ke liye total price likhein (*80 lakh*), rent ke liye monthly rent (*25k*).",
    per_month: "/month",
    deposit: "Deposit",
    for_rent: "rent pe",
    to_buy: "kharidne ke liye",
    head_stretch: '*{crit}* ke sabse kareeb (kuch budget se thode upar hain, owner offer consider kar sakte hain):',
    head_nearby: '{loc} mein abhi kuch nahi hai, par ye paas mein hain 📍',
    head_closest: '*{crit}* ka exact match abhi nahi hai, par ye sabse kareeb hain:',
    footer: 'Free site visit ke liye number (jaise *1*) bhejein, photos ke liye *photos 1*, ya kuch bhi poochhiye.',
    none: 'Abhi *{crit}* ke liye koi ghar listed nahi hai. Har hafte nayi listings aati hain. Aapki requirement note kar loon aur nayi aane pe bataun?',
    human: 'Zaroor 🙏 Hamari team ka koi person jaldi hi yahin aapko reply karega.',
    intro: '👋 Main *Vulturus* hoon, Pune ke liye ek automated property assistant. Kisi person se baat karne ke liye kabhi bhi *human* likhein.',
    photos_which: 'Zaroor! Kis property ki photos chahiye? Aise likhein: *photos 1*.',
    photos_send: '📸 *{title}* ({loc})\n{price}\nPasand aaya? Free site visit ke liye *visit* likhein.',
    photos_none: '*{title}* ki photos abhi upload nahi hui hain 🙏 Request note kar li hai. Dekhne ka best tareeka free site visit hai, book kar doon?',
    offer_ack: 'Note kar liya 👍 *{title}* (listed {price}) ke liye aapka offer *{amt}*. Main owner tak pahunchata hoon. Site visit ke baad offer pe best response milta hai, visit book karun?',
    offer_which: 'Ye offer kis property ke liye hai? Uska number bhejein, jaise *1*.',
    price_request: 'Price on request',
    above: 'budget se ~{pct}% upar, owner offer consider kar sakte hain',
    pick_prompt: 'Kaunsa pasand aaya? Uska number (jaise *1*) bhejein, main free site visit set kar dunga.'
  }
};
for (const k in EXTRA) T[k] = Object.assign(T[k] || {}, EXTRA[k]);
const L = T[lang] || T.en;
const fill = (key, vars) => { let s = L[key] || T.en[key] || ''; for (const k in (vars || {})) s = s.split('{' + k + '}').join(String(vars[k])); return s; };
const OPEN_L = hourLabel(OPEN), CLOSE_L = hourLabel(CLOSE);
const LOCALE = { en: 'en-IN', hinglish: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };
const dateLabel = d => new Date(d + 'T00:00:00Z').toLocaleDateString(LOCALE[lang] || 'en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const priceText = p => p ? fmtPrice(p) : fill('price_request');

// ---------- listings: sale only, sane prices ----------
const bhkOf = r => num(r.bhk) || num((str(r.title).match(/(\d)\s*bhk/i) || [])[1]);
const isRentL = r => /rent|lease/i.test(str(r.listing_type));
const WANT_RENT = st.deal === 'rent';
// a price that doesn't fit the listing type (e.g. 52000 on a sale) = unknown for budget matching
const priceOf = r => { const p = num(r.price_inr); return isRentL(r) ? (p >= 2000 && p < MIN_SALE_PRICE ? p : 0) : (p >= MIN_SALE_PRICE ? p : 0); };
const money = v => fmtPrice(v) + (WANT_RENT ? L.per_month : '');
const priceShow = r => { const p = num(r.price_inr); return (p ? fmtPrice(p) + (isRentL(r) ? L.per_month : '') : fill('price_request')) + (isRentL(r) && num(r.deposit) ? ' · ' + L.deposit + ' ' + fmtPrice(num(r.deposit)) : ''); };
const WANT_AMEN = ['metro', 'school', 'college', 'hospital', 'it park', 'mall', 'gym', 'pool', 'swimming', 'parking', 'garden', 'lift', 'market', 'station', 'highway', 'temple'].filter(w => low.includes(w));
const sellable = all.filter(r => {
  const s = norm(r.status);
  if (s && s !== 'available') return false;
  if (isRentL(r) !== WANT_RENT) return false; // only rentals for renters, only sales for buyers
  return !!(num(r.price_inr) || bhkOf(r) || canonType(r.property_type)); // hide junk rows
});
const byId = id => all.find(r => str(r.listing_id).toUpperCase() === str(id).toUpperCase());

function search() {
  const want = canonLoc(st.locality);
  const cityWide = !want || CITY_WIDE.includes(want);
  const wantType = canonType(st.property_type);
  const wantFurn = canonFurn(st.furnishing);
  const minB = st.budget_min, maxB = st.budget_max;
  const noCriteria = !st.bhk && !minB && !maxB && cityWide && !wantType;
  const near = cityWide ? [] : (NEARBY[want] || []);
  const ignoreBhk = wantType === 'plot' || wantType === 'commercial';

  const scored = sellable.map(r => {
    const p = priceOf(r), b = bhkOf(r), t = canonType(r.property_type) || canonType(r.title);
    let s = 0; const notes = [];
    let area = 'same';
    if (!cityWide && !inArea(r, want)) {
      const nb = near.find(n => inArea(r, n));
      if (nb) { area = 'nearby'; s += 3; notes.push('in ' + titleCase(nb) + ' (near ' + titleCase(want) + ')'); }
      else { area = 'far'; s += 8; notes.push('in ' + (clean(r.locality) || 'Pune')); }
    }
    let over = 0;
    if (maxB && p > maxB) { over = (p - maxB) / maxB; s += over <= MARGIN ? over * 20 : 6 + over * 10; if (over <= MARGIN) notes.push(fill('above', { pct: Math.max(1, Math.round(over * 100)) })); else notes.push(fmtPrice(p) + ' is above your budget'); }
    if (minB && p && p < minB * (1 - MARGIN)) s += 2;
    if (!p) { s += 1.5; }
    const amen = (str(r.description) + ' ' + str(r.amenities) + ' ' + str(r.landmarks)).toLowerCase(); for (const w of WANT_AMEN) if (amen.includes(w)) s -= 1;
    if (st.bhk && !ignoreBhk && b !== st.bhk) { s += b ? Math.abs(b - st.bhk) * 4 : 3; if (b) notes.push(b + ' BHK'); }
    if (wantType && t && t !== wantType) { s += 5; notes.push(t); }
    else if (!wantType && st.bhk && (t === 'plot' || t === 'commercial')) { s += 8; notes.push(t); }
    if (wantFurn && canonFurn(r.furnishing) && canonFurn(r.furnishing) !== wantFurn) { s += 0.5; notes.push(canonFurn(r.furnishing)); }
    if (maxB && p && p <= maxB) s += (maxB - p) / maxB * 0.5; // prefer closest to budget
    const exact = area === 'same' && (!maxB || !p || p <= maxB) && (!st.bhk || ignoreBhk || b === st.bhk) && (!wantType || !t || t === wantType);
    const stretch = !exact && area === 'same' && maxB && p > maxB && over <= MARGIN && (!st.bhk || ignoreBhk || b === st.bhk);
    return { r, s, notes, exact, stretch, area, over };
  }).sort((a, b) => a.s - b.s);

  const crit = [];
  if (st.bhk && !ignoreBhk) crit.push(st.bhk + ' BHK');
  if (wantType && wantType !== 'apartment') crit.push(wantType);
  if (!cityWide) crit.push(titleCase(want));
  if (minB && maxB) crit.push(fmtPrice(minB) + '–' + money(maxB));
  else if (maxB) crit.push('≤ ' + money(maxB));
  else if (minB) crit.push('≥ ' + money(minB));
  if (wantFurn) crit.push(wantFurn);
  crit.push(WANT_RENT ? L.for_rent : L.to_buy);

  const exact = scored.filter(x => x.exact);
  let picks, type;
  if (exact.length) { picks = exact.concat(scored.filter(x => x.stretch)).slice(0, 3); type = picks.some(x => x.stretch) ? 'stretch' : 'exact'; }
  else if (scored.some(x => x.stretch)) { picks = scored.filter(x => x.stretch || x.exact).slice(0, 3); type = 'stretch'; }
  else if (scored.length && scored[0].area === 'nearby') { picks = scored.filter(x => x.area !== 'far').slice(0, 3); type = 'nearby'; }
  else { picks = scored.slice(0, 3); type = 'closest'; }
  return { picks, type, cityWide, noCriteria, crit: crit.join(' · ') || 'Pune', total: sellable.length };
}

const line = (x, i) => {
  const r = x.r;
  const t = canonType(r.property_type);
  const facts = [bhkOf(r) ? bhkOf(r) + ' BHK' : '', t && t !== 'apartment' ? titleCase(t) : '', titleCase(canonFurn(r.furnishing) || str(r.furnishing)), num(r.area_sqft) ? num(r.area_sqft) + ' sq ft' : ''].filter(Boolean).join(' · ');
  const parts = [clean(r.address), clean(r.locality)].filter(Boolean);
  const where = parts.length === 2 && canonLoc(parts[0]).includes(canonLoc(parts[1])) ? parts[0] : parts.join(', ');
  const near = (str(r.landmarks) || ((str(r.description).match(/\b(?:near|close to|next to|opp\.?|opposite)\b[^.,;\n]{3,40}/i) || [])[0] || '')).trim();
  const d = (x.exact ? [] : x.notes).join(', ');
  return i + '. *' + clean(r.title) + '*\n   ' + facts + '\n   📍 ' + (clip(where, 70) || 'Pune') + (near ? '\n   ✨ ' + clip(near, 60) : '') + '\n   💰 ' + priceShow(r) + (d ? '\n   ↳ ' + d : '');
};
const details = r => r ? [
  'ID ' + r.listing_id, clean(r.title), (clean(r.locality) || 'Pune') + (str(r.address) ? ' (' + clean(r.address) + ')' : ''),
  (isRentL(r) ? 'FOR RENT ' : 'FOR SALE ') + 'price ' + priceShow(r), bhkOf(r) ? bhkOf(r) + ' BHK' : '', str(r.property_type), num(r.area_sqft) ? num(r.area_sqft) + ' sq ft' : '',
  str(r.furnishing), str(r.image_url) ? 'photos available' : 'no photos uploaded', str(r.amenities) ? 'amenities: ' + clean(r.amenities) : '', str(r.landmarks) ? 'landmarks: ' + clean(r.landmarks) : '', str(r.description) ? 'description: ' + clip(r.description, 400) : ''
].filter(Boolean).join(' | ') : '';

// ---------- decide the reply ----------
let reply = '', image_url = '', check_slot = false, start_iso = '', end_iso = '';
let reply_confirmed = '', reply_taken = '', session_confirmed = null, session_taken = null, lead = null, offer = null, historyNote = '';
let listBlock = '', situation = '', needs_agent = false, buttons = [];
const focus = () => byId(st.selected_id) || (picked && byId(picked.id)) || (shownList[0] && byId(shownList[0].id));

if (intent === 'budget_check') {
  reply = fill('budget_check', { amt: fmtPrice(budgetIssue) });
} else if (intent === 'human') {
  reply = fill('human');
  historyNote = 'customer asked for a human';
} else if (intent === 'ask_deal') {
  reply = fill('ask_deal');
  buttons = [L.btn_buy, L.btn_rent];
  historyNote = 'asked: buy or rent?';
} else if (intent === 'photos') {
  const pn = num(numInText);
  const target = (pn && shownList.find(x => x.n === pn) && byId(shownList.find(x => x.n === pn).id)) || byId(typedId) || byId(st.selected_id) || (shownList.length === 1 && byId(shownList[0].id));
  if (!target) reply = shownList.length ? fill('photos_which') : fill(WANT_RENT ? 'ask_criteria_rent' : 'ask_criteria');
  else {
    st.selected_id = target.listing_id;
    const vars = { title: clean(target.title), loc: clean(target.locality) || 'Pune', price: priceShow(target) };
    const img = str(target.image_url).split(/[\s,]+/).find(u => /^https?:\/\//.test(u)) || '';
    if (img) { image_url = img; reply = fill('photos_send', vars); historyNote = 'sent photos of ' + target.listing_id; }
    else { reply = fill('photos_none', vars); historyNote = 'customer wanted photos of ' + target.listing_id + ' (none uploaded)'; }
  }
} else if (intent === 'offer') {
  const target = focus();
  if (!target) reply = fill('offer_which');
  else {
    st.selected_id = target.listing_id; st.offer_amount = offerAmt; st.offer_listing = target.listing_id;
    const p = priceOf(target), gap = p ? (p - offerAmt) / p : 0;
    const vars = { amt: money(offerAmt), title: clean(target.title), price: priceShow(target) };
    reply = fill('offer_ack', vars);
    offer = { customer_name: st.customer_name, phone, listing_id: target.listing_id, title: clean(target.title), locality: clean(target.locality), listed_price: p, offer_amount: offerAmt, broker_name: str(target.broker_name), broker_phone: str(target.broker_phone).replace(/\D/g, '') };
    const band = !p ? 'listing price not set' : gap < 0 ? 'offer is ABOVE the listed price: honestly tell them the listed price is ' + fmtPrice(p) + ', so they do not need to offer more' : gap === 0 ? 'offer equals the listed price: strong offer' : gap <= 0.05 ? 'offer is within 5% of listed price: realistic, owner may well accept' : gap <= MARGIN ? 'offer is ' + Math.round(gap * 100) + '% below listed price: possible but owner may counter; suggest meeting midway' : 'offer is ' + Math.round(gap * 100) + '% below listed price: very low, owner is unlikely to accept; gently suggest a more realistic number (within about 5-10% of listed price) without pressure';
    situation = 'Customer made a price OFFER of ' + fmtPrice(offerAmt) + ' for ' + target.listing_id + ' (listed ' + priceText(p) + '). Assessment: ' + band + '. You record it and will put it to the owner; you can NOT accept or promise any price. Encourage a site visit (offers are taken more seriously after a visit).';
    historyNote = 'customer offered ' + fmtPrice(offerAmt) + ' for ' + target.listing_id + ' (listed ' + priceText(p) + ')';
    needs_agent = true;
  }
} else if (intent === 'property_search') {
  const res = search();
  st.selected_id = '';
  needs_agent = false; // lists are ready-made: skip the 2nd AI call for speed
  if (res.noCriteria) { reply = fill(WANT_RENT ? 'ask_criteria_rent' : 'ask_criteria'); situation = 'Customer wants a home but has not given budget/BHK/area yet. Ask for the single most useful missing detail.'; }
  else if (!res.picks.length) { reply = fill('none', { crit: res.crit }); situation = 'No homes are listed at all right now. Offer to note their requirement.'; }
  else {
    const head = res.type === 'exact' ? fill('head_exact', { crit: res.crit }) : res.type === 'stretch' ? fill('head_stretch', { crit: res.crit }) : res.type === 'nearby' ? fill('head_nearby', { loc: titleCase(canonLoc(st.locality)) }) : fill('head_closest', { crit: res.crit });
    listBlock = res.picks.map((x, i) => line(x, i + 1)).join('\n\n') + '\n\n' + fill('footer');
    reply = head + '\n\n' + listBlock;
    st.shown = res.picks.map((x, i) => (i + 1) + '|' + x.r.listing_id + '|' + clean(x.r.title)).join(';');
    situation = 'Search result type: ' + res.type + ' for "' + res.crit + '". ' + ({
      exact: 'These match what they asked.',
      stretch: 'Some options are up to 15% above their budget; mention owners may negotiate.',
      nearby: 'Nothing in the exact area; these are in nearby areas. Say so honestly.',
      closest: 'Nothing matches exactly; these are the closest available homes we have. Say honestly what is different (area/BHK/budget) and ask if they are flexible on that.'
    })[res.type];
    historyNote = 'showed ' + res.picks.map(x => x.r.listing_id).join(', ') + ' for ' + res.crit;
  }
} else if (intent === 'book_visit') {
  if (st.booking_status !== 'in_progress') st.booking_status = 'in_progress';
  const prop = byId(st.selected_id);
  if (!prop) reply = shownList.length ? fill('book_which') : fill('book_need_search');
  else {
    const title = clean(prop.title), loc = clean(prop.locality) || 'Pune';
    if (norm(prop.status) && norm(prop.status) !== 'available') { reply = fill('book_unavailable', { title }); st.selected_id = ''; }
    else {
      const missing = [];
      if (!st.meeting_date) missing.push(L.m_date);
      if (!st.meeting_time) missing.push(L.m_time);
      if (!st.customer_name) missing.push(L.m_name);
      if (missing.length) reply = fill('book_ask', { title, loc, missing: missing.join(L.and), open: OPEN_L, close: CLOSE_L });
      else {
        const p = st.meeting_time.split(':').map(Number);
        const startMin = p[0] * 60 + p[1], endMin = startMin + VISIT_MIN;
        const nowIst = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 16);
        if ((st.meeting_date + 'T' + st.meeting_time) <= nowIst) { reply = fill('book_past'); st.meeting_date = ''; st.meeting_time = ''; }
        else if (startMin < OPEN * 60 || endMin > CLOSE * 60) { reply = fill('book_hours', { open: OPEN_L, close: CLOSE_L }); st.meeting_time = ''; }
        else {
          check_slot = true;
          start_iso = st.meeting_date + 'T' + st.meeting_time + ':00+05:30';
          end_iso = st.meeting_date + 'T' + hhmm(endMin) + ':00+05:30';
          const broker = str(prop.broker_name);
          const vars = { title, loc, name: st.customer_name, date: dateLabel(st.meeting_date), time: timeLabel(st.meeting_time), open: OPEN_L, close: CLOSE_L, broker_line: broker ? fill('broker_line', { broker, phone: str(prop.broker_phone).replace(/\D/g, '') ? '\n📞 +' + (str(prop.broker_phone).replace(/\D/g, '').length === 10 ? '91' : '') + str(prop.broker_phone).replace(/\D/g, '') : '' }) : '' };
          reply_confirmed = fill('confirmed', vars);
          reply_taken = fill('slot_taken', vars);
          historyNote = 'visit requested ' + st.meeting_date + ' ' + st.meeting_time + ' for ' + prop.listing_id;
          lead = { customer_name: st.customer_name, phone, deal: st.deal === 'rent' ? 'Rent' : 'Buy', listing_id: prop.listing_id, title, locality: loc, address: str(prop.address), broker_name: broker, broker_phone: (str(prop.broker_phone).replace(/\D/g, '').length === 10 ? '91' : '') + str(prop.broker_phone).replace(/\D/g, ''), budget: st.budget_max || '', date_label: dateLabel(st.meeting_date), time_label: timeLabel(st.meeting_time), en_date: new Date(st.meeting_date + 'T00:00:00Z').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }), en_time: timeLabel(st.meeting_time) };
          reply = reply_taken;
        }
      }
    }
  }
} else if (intent === 'pick_prompt') {
  reply = fill('pick_prompt');
  needs_agent = false;
} else {
  let r = str(ai.reply);
  const unsafe = /\+?\d[\d\s-]{8,}\d/.test(r) || /\b(confirmed|booked)\b|कन्फर्म|बुक हो|निश्चित झाली/i.test(r);
  reply = (!r || unsafe) ? fill(WANT_RENT ? 'ask_criteria_rent' : 'ask_criteria') : r.slice(0, 1200);
  situation = 'General message or a specific question. Answer it like a real broker using only the facts given; if it is about a property, use its details. Then move the conversation one step forward (a qualifying question, photos, or a site visit).';
  needs_agent = true;
}
if (budgetIssue && intent !== 'budget_check') situation += ' Their amount ' + fmtPrice(budgetIssue) + ' does not fit a ' + (WANT_RENT ? 'monthly rent' : 'purchase price') + '. Clarify kindly (buy = total price like 80 lakh, rent = monthly like 25k); do not repeat the same question word for word.';

let intro = '';
if (!str(row.history) && !str(row.last_message_id)) {
  intro = fill('intro');
  reply = intro + '\n\n' + reply;
  if (reply_confirmed) reply_confirmed = intro + '\n\n' + reply_confirmed;
  if (reply_taken) reply_taken = intro + '\n\n' + reply_taken;
}

// ---------- memory (last 10 turns) ----------
const userClip = clip(text, 220);
const prevTurns = turns.slice(-(MEMORY_TURNS - 1));
st.history = prevTurns.concat('U: ' + userClip + ' | A: ' + clip(historyNote || reply, 350)).join(' ## ');
if (check_slot) {
  session_confirmed = Object.assign({}, st, { booking_status: 'confirmed', meeting_date: '', meeting_time: '' });
  session_taken = Object.assign({}, st, { meeting_time: '' });
}

// ---------- facts for the AI broker ----------
const fmtB = st.budget_min && st.budget_max ? fmtPrice(st.budget_min) + '–' + fmtPrice(st.budget_max) : st.budget_max ? 'up to ' + fmtPrice(st.budget_max) : st.budget_min ? 'from ' + fmtPrice(st.budget_min) : 'not given';
const focusProp = (intent === 'property_search') ? null : focus();
const agent_context = [
  'TODAY: ' + new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10) + ' (IST). Reply language: ' + ({ en: 'English', hi: 'Hindi (Devanagari)', mr: 'Marathi (Devanagari)', hinglish: 'Hinglish (Hindi in Latin letters)' }[lang] || 'English') + '.',
  'CUSTOMER: name ' + (st.customer_name || 'unknown') + '. Wants to ' + (st.deal === 'rent' ? 'RENT (budget is per month)' : st.deal === 'buy' ? 'BUY' : 'BUY or RENT (not said yet)') + '. Budget ' + fmtB + '; BHK ' + (st.bhk || 'not given') + '; area ' + (st.locality || (st.locality_flexible ? 'anywhere in Pune' : 'not given')) + (st.locality_flexible ? ' (flexible on area)' : '') + '; type ' + (st.property_type || 'any') + '; furnishing ' + (st.furnishing || 'any') + '.' + (st.offer_amount ? ' Earlier offer: ' + fmtPrice(st.offer_amount) + ' on ' + st.offer_listing + '.' : '') + (st.booking_status ? ' Booking status: ' + st.booking_status + '.' : ''),
  'SITUATION: ' + (situation || 'Reply helpfully.'),
  shownList.length && intent !== 'property_search' ? 'PREVIOUSLY SHOWN OPTIONS:\n' + shownList.map(x => x.n + '. ' + details(byId(x.id))).join('\n') : '',
  focusProp ? 'PROPERTY IN FOCUS: ' + details(focusProp) : '',
  listBlock ? 'LIST THAT WILL BE APPENDED BELOW YOUR MESSAGE (do not repeat it):\n' + listBlock : '',
  intent === 'property_search' && st.shown ? 'DETAILS OF THESE OPTIONS (use for questions):\n' + st.shown.split(';').map(x => { const q = x.split('|'); return q[0] + '. ' + details(byId(q[1])); }).join('\n') : '',
  'WE HAVE ' + sellable.length + (WANT_RENT ? ' homes for rent' : ' homes for sale') + ' in total, in: ' + [...new Set(sellable.map(r => clean(r.locality) || 'Pune'))].slice(0, 25).join(', ') + '.',
  'CONVERSATION SO FAR (oldest first):\n' + (prevTurns.join('\n') || '(new customer)'),
  'CUSTOMER NOW SAYS: ' + text,
  'FALLBACK DRAFT (use its facts if helpful, improve the tone): ' + clip(reply, 700)
].filter(Boolean).join('\n\n');

return [{ json: {
  phone, phone_number_id: str(trig.metadata && trig.metadata.phone_number_id), intent, lang,
  reply, image_url, session: st, confirmed: false,
  check_slot, start_iso, end_iso, reply_confirmed, reply_taken, session_confirmed, session_taken, lead, offer,
  needs_agent: needs_agent && !check_slot, agent_context, list_block: listBlock, intro,
  history_prev: prevTurns.join(' ## '), user_clip: userClip, history_note: historyNote, buttons, deal: st.deal
} }];
