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
