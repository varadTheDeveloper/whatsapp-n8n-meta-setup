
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
