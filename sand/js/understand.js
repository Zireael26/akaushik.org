// How the page understands on its own: plain local logic, no model, no network. What it is not sure of may go to the AI (wantsAI).
// First a few whole questions people really ask, then single words from a small lexicon (English, Hinglish, Hindi).
// Typos and loose spellings are measured, and every answer carries a confidence.
const L = (s) => s.trim().split(/\s*,\s*/).map(w => { const [t, k] = w.split(':'); return [t, k ? +k : 1]; });

// weight 1 = on its own this word settles it; less = it only hints
const LEX = {
  neev: L(`neev, onneev, onneev.com, truck, trk:.72, lorry, tempo:.8, van:.7, delivery, deliver, distributor, distribution, dispatch, transport:.8, transporter:.8, shipment, shipping:.9, shipped:.9, order:.8, orders:.85, order book, fmcg, pharma, medicine:.7, dairy, whatsapp, tally:.9, ledger, bahi, bahi khata, udhaar, udhar, baaki, baki, bakaya, hisaab, hisab, hisaab kitaab, maal, saamaan:.8, samaan:.8, gaadi:.9, gadi:.9, dukaan:.85, dukan:.85, dukandar, shop:.75, shopkeeper, kirana, grocery:.8, store:.6, chit:.8, parchi, chitthi:.45, khata, credit:.6, dues, owed:.8, owe:.8, pending:.6, packing:.8, warehouse:.8, godown, godam, wholesale, wholesaler, retailer:.8, vyapari, dhandha:.8, stock:.6, inventory:.7, supply:.7, supply chain, box:.5, boxes:.5, peti:.8, msme:.7, invoice:.6, bill:.55, doodh:.7, milk:.6, dawai:.7,
    ट्रक, नीव, नींव, उधार, बाकी, बकाया, माल, सामान, गाड़ी, दुकान, दुकानदार, ऑर्डर, हिसाब, खाता, बही, गोदाम, पर्ची, दूध, दवाई, किराना, व्यापार:.8`),
  vericite: L(`vericite, vericite.ai, veri cite, cite, citation, citations, citing, book, books, kitab, kitaab, kitaben, shelf, bookshelf, library, librarian, school, schools, schoool, college:.6, institution:.8, institute:.8, page:.7, pages:.7, panna:.8, document:.8, documents:.8, docs:.7, pdf:.7, retrieval, rag, source:.6, sources:.7, reference:.7, references:.7, hallucination:.8, student:.8, students:.8, teacher:.8, teachers:.8, vidyarthi, shikshak, padhai:.8, padhna:.7, pustak, pustakalaya, syllabus, handbook:.8, textbook, evidence:.7, proof:.6, saboot:.7,
    किताब, किताबें, स्कूल, विद्यालय, पुस्तक, पुस्तकालय, पन्ना, पढ़ाई, छात्र, शिक्षक, सबूत:.7`),
  bluehost: L('bluehost, blue host, ai builder, website builder, app builder, builder:.7, hosting:.8, host:.6, website:.85, websites:.85, site builder, webpage:.8, web page:.8, web app:.8, landing page:.8, browser:.75, domain:.6, bakery:.75, agents framework, framework:.6, gateway:.7, agents:.55, agent:.55, employer:.7, day job:.8, naukri:.6, job:.5, वेबसाइट, ब्राउज़र'),
  curat: L('curat, curat.money, curat money, curatmoney, crypto, crypto card, crypto cards, card:.8, cards:.8, bitcoin:.8, ethereum:.8, stablecoin:.8, custody, scale, scales, weighing, balance:.9, tarazu, taraju, tarazoo, tolna, compare, comparison, comparing, tulna, wallet:.7, paisa:.8, paise:.8, money:.75, rupee:.6, rupaya:.6, fair:.6, finance:.6, fintech:.7, vazan:.7, तराज़ू, तराजू, पैसा, पैसे, तुलना, क्रिप्टो, कार्ड, बटुआ:.7'),
  trellis: L('trellis, gate, gates, merge, merge gate, pull request, rules:.8, rule:.7, checks:.8, check:.55, coding agents, coding agent, guardrail, guardrails, lattice, fence:.8, darwaza, darwaja, phatak, niyam:.8, honest:.6, ci:.6, code review:.8, review:.55, lint:.7, quality:.5, दरवाज़ा, दरवाजा, फाटक, नियम'),
  effisite: L('effisite, effi site, geteffisite, geteffisite.com, construction, construction site, crane, building:.7, builder site, bricks, brick, eent, cement, steel:.6, sariya, material:.7, materials:.75, contractor, thekedar, thekedaar, mistri, mazdoor:.7, site management, site engineer, imarat, nirman, makaan:.7, civil:.6, ईंट, ईंटें, सीमेंट, क्रेन, निर्माण, ठेकेदार, मिस्त्री, इमारत'),
  clusterbid: L('clusterbid, cluster bid, clusterbid.com, gpu, gpus, compute, cluster, server:.7, servers:.75, rack:.8, racks:.8, data centre:.8, data center:.8, datacenter:.8, nvidia:.6, bid, bids, bidding, auction, neelami, boli:.7, gavel, hammer:.7, hathoda:.7, broker, brokerage, dalal:.7, नीलामी, बोली:.7, हथौड़ा:.7, सर्वर'),
  about: L('about, about you, bio, yourself:.9, background:.8, experience:.7, anubhav:.7, micrograd, makemore, gradient, gradient descent, descent, neural, neural network, network:.5, networks:.5, learn:.6, learning:.6, machine learning:.7, seekhna:.6, foundations, foundation:.8, valley:.8, ghati:.7, hill:.6, pahad:.6, india:.7, bharat:.7, engineer:.6, abhishek:.75, kaushik:.75, kaun:.8, parichay, story:.6, kahani:.6, backprop, परिचय, कौन, अनुभव, भारत, कहानी:.7'),
  writing: L('writing, write, wrote, written:.7, blog, blogs, essay, essays, article, articles, post:.7, posts:.8, newsletter:.6, read:.6, reading:.6, pencil, pensil, pen, likhna, likha, likhai, lekh, kalam, notes:.6, msmes:.7, fastembed, tei, embeddings:.7, lekhan, लेख, कलम, पेंसिल, लिखना, लेखन'),
  contact: L('contact, contacts, email, e-mail, mail, gmail, hello@akaushik.org, envelope, lifafa, letter:.8, hire, hire you, hiring:.9, recruit:.8, reach:.7, reach out, linkedin, github, message:.7, sampark, talk:.7, chat:.6, call:.6, meeting:.6, meet:.7, baat:.7, baat karni, milna:.7, khat, chitthi:.7, chithi:.7, patra:.7, work together, collaborate:.8, collaboration:.8, संपर्क, चिट्ठी, ईमेल, लिफाफा, पत्र, बात:.7'),
  studios: L('studio, studios, pots:.8, pot:.7, clay:.7, mitti:.7, brands:.8, brand:.6, dime signature, dime:.7, factor of awe, awe:.6, halo slip, halo:.7, hello wafer, wafer:.8, monsoon mast, monsoon & mast, monsoon:.8, pebble pockets, pebble:.7, peer reps, reps:.6, matka:.8, ghada:.7, kumhar:.8, small studios, side projects:.9, मटका, घड़ा, मिट्टी:.8, कुम्हार'),
  chai: L('chai, tea, kulhad, kulhar, biscuit, biskut, cutting chai, adrak:.7, coffee:.6, चाय, कुल्हड़, बिस्कुट'),
  name: L('home, akaushik.org, start, restart, reset:.8, back:.6, wapas:.6, naam:.8, name:.7, beginning, shuru:.7, नाम, शुरू:.7'),
  work: L('work:.8, projects, project:.8, portfolio, case study:.8, case studies:.8, kaam, kaam dikhao, everything:.7, all:.5, product:.6, products:.7, startup:.6, startups:.7, company:.5, companies:.6, shelf of work, sab:.5, sab kuch:.7, काम, प्रोजेक्ट, सब कुछ:.7'),
};
// Asked often, and the site holds no answer. Saying so is different from not understanding.
const NOT_ON_RECORD = [['age', 'age aged umar umr birthday born janam उम्र जन्मदिन'], ['price', 'salary salaries ctc rate rates price prices pricing cost costs fee fees charge charges budget quote tankhwah daam keemat kimat kharcha कीमत दाम फीस खर्चा वेतन'], ['studies', 'university degree graduated graduate studied iit nit btech'], ['numbers', 'revenue customers clients users funding valuation profit turnover investor investors kamai कमाई'], ['awards', 'award awards prize'], ['CV', 'cv resume resumé biodata'], ['availability', 'availability notice'], ['tools', 'stack python javascript typescript rust react langchain pytorch'], ['private life', 'wife husband married shaadi girlfriend boyfriend religion caste jaati family phone address politics hobby hobbies शादी परिवार फोन पता']].map(([k, w]) => [k, w.split(' ')]);
const STOP = new Set(`a an the of to in on for is are was were be am do does did i me my you your he she they him his her it its this that these those and or with at by from can could would will please pls show build make tell give see want what whats which how why where when u ur r kya kyaa hai hain ho hoon hu ka ki ke ko mein me se par aur ye yeh wo woh mujhe mera meri mere aap aapka aapke aapki tum tumhara tu dikhao dikha dikhaye batao bata bataye banao bana banaye karo kar karte karta karna chahiye kahan kaise kitna kitne kitni kyun ek the tha thi just some any let lets us we our up out go have has had get there here into like need know also so if then but not no yes haan nahi ji bhai sir madam
  क्या है हैं हो का की के को में से पर और यह ये वह वो मुझे मेरा मेरी आप आपका तुम दिखाओ बताओ बनाओ करो कैसे कहाँ कहां कितना एक जी`.split(/\s+/));
const GREET = new Set('hi hii hello hey heya namaste namaskar pranam hola salaam salam yo sup नमस्ते नमस्कार प्रणाम'.split(' '));
export const LABEL = { neev: 'Neev', vericite: 'VeriCite', bluehost: 'Bluehost', curat: 'curat.money', trellis: 'Trellis', effisite: 'EffiSite', clusterbid: 'ClusterBid', about: 'About', writing: 'Writing', contact: 'Contact', studios: 'the small studios', chai: 'chai', name: 'the name', work: 'the work' };

// Whole questions. Each is tried in order on the tidied text; the first that fits answers.
const YOU = '(?:you|u|he|she|they|abhishek|abhishek kaushik|aap|tum|tu|आप|तुम|अभिषेक)', RX = (s, f = 'u') => new RegExp(s.replace(/YOU/g, YOU), f);
const ASKED = [
  // known, but not ours to tell
  [RX('(?:private|personal|confidential|secret|gupt|गुप्त)'), { kind: 'private', why: 'said' }],
  [RX('^(?!(?:is it|should i|how do i|how to)\\b)(?:.*(?:name|names|list|data|details?|detail|number|contacts?|phone|who are|which|share|give|show).*\\b(?:customers?|clients?|distributors?|shops?|schools?|students?|users?)\\b(?!.*help)|.*\\b(?:customers?|clients?|students?|users?)\\b.*(?:names?|list|data|details?|orders?|numbers?|phone)|(?:(?:and|so|ok|but) )?(?:who|kaun)\\b.*(?:uses?|using|customers?|clients?|buys?)|.*ग्राहक)'), { kind: 'private', why: 'people' }],
  [RX('(?:bluehost|ai builder).*(?:inside|internal|internals|architecture|prompt|prompts|model|models|which llm|code|infra|infrastructure|works? (?:inside|internally)|scale|cost)|(?:how does|how do|kaise).*(?:bluehost|ai builder).*(?:work|kaam)'), { kind: 'private', why: 'bluehost' }],
  [RX('(?:what|which) (?:model|llm).*(?:bluehost|ai builder)'), { kind: 'private', why: 'bluehost' }],
  [RX('how old (?:is|are) YOU'), { kind: 'record', topic: 'age', word: 'how old' }],
  [RX('(?:what|anything).*(?:written|wrote|write about)'), { kind: 'shape', id: 'writing' }],
  // the page itself
  [RX('(?:are|r) (?:you|u|this) (?:an? )?(?:real |human|ai\\b|bot|robot|chatgpt|gpt|claude|llm)|(?:is|kya) (?:this|it|ye|yeh) (?:an? )?(?:ai|chatgpt|gpt|chatbot|bot)|^chatgpt$|(?:how|kaise) (?:does|do|ye|yeh|is) (?:this|it|the sand|page|site|kaam).*|how (?:is|was) this (?:made|built)|who made this|which model'), { kind: 'word', text: 'JUST SAND', why: 'sand' }],
  [RX('^(?:thanks?|thank you|thx|ty|shukriya|dhanyavaad|dhanyawad|धन्यवाद|शुक्रिया)(?: .*)?$'), { kind: 'word', text: 'WELCOME', why: 'thanks' }],
  [RX('^(?:bye|goodbye|see you|alvida|tata|phir milenge|अलविदा)(?: .*)?$'), { kind: 'word', text: 'COME BACK', why: 'bye' }],
  [RX('^(?:wow|nice|cool|awesome|amazing|beautiful|love (?:it|this)|great|good job|mast|badhiya|zabardast|kya baat(?: hai)?|वाह|मस्त)(?: .{0,14})?$'), { kind: 'word', text: 'THANK YOU', why: 'praise' }],
  [RX('^(?:help|madad|options|menu|\\?+|what can (?:you|i|this|it) .*|kya kya .*|what is this|ye kya hai|yeh kya hai|मदद)$'), { kind: 'shape', id: 'work', say: 'You can ask for any of these, in English, Hindi or a mix. Or push the ball through something.' }],
  // hiring, money, time
  [RX('(?:are|r) YOU (?:free|available|open|busy|looking)|YOU (?:free|available|khali|busy)(?: h(?:o|ai|ain))?$|(?:free|available|khali) (?:ho|hai|hain)|(?:open to|looking for) (?:work|job|roles?|freelance|projects?)|freelanc|when can YOU start|time hai|खाली|फ्री'), { kind: 'shape', id: 'contact', why: 'free' }],
  [RX('how much|(?:kitna|kitne|kitni) (?:paisa|paise|rupay\\w*|loge|lete|lenge|charge|lagega|lagenge|ka|ke|ki)\\b|what (?:do|does|would|will) (?:YOU|it|this) (?:charge|cost)|(?:your|hourly|day) rate|कितना|कितने'), { kind: 'record', topic: 'price', word: 'how much', to: 'contact' }],
  [RX('(?:can|could|will|would) YOU (?:help|build|make|do|work|fix|automate)|help (?:me|my|us|our)|(?:meri|mere|mera|hamari|hamare|my|our)\\b.*(?:madad|help|dukaa?n|shop|store|business|company|factory|karobar|dhandha)|(?:madad|help) (?:chahiye|karo|karoge|kar do|kar sakte)|ai for (?:my|our|a|small)|(?:small|my|our) business|मेरी दुकान|मदद'), { kind: 'help' }],
  [RX('(?:hire|contract|recruit) (?:YOU|him|her|them)|(?:want|need|like) to (?:hire|talk|meet|work with|contact|write to|call)|(?:how|kaise) (?:can|do|to|kar\\w*)?.*(?:contact|reach|sampark|baat)|get in touch|say hi to|^(?:please )?write to YOU$'), { kind: 'shape', id: 'contact' }],
  // who and what
  [RX('^(?:who|kaun|kon|कौन)(?: (?:is|are|r|hai|hain|ho|हैं|है|हो))?(?: (?:YOU|this|behind this|ye|yeh))?(?: (?:hai|hain|ho|हैं|है|हो))?$|^(?:YOU) (?:kaun|kon|कौन)(?: .*)?$|(?:tell me|batao|bataye|bataiye).*(?:about|bare|baare) (?:mein )?(?:YOU|yourself|urself|him|them)\\b.*|about (?:YOU|yourself|urself)|(?:apne|aapke|tumhare|अपने|आपके) (?:baa?re|बारे).*|introduce|your (?:story|background)|where (?:are|r|do|does|is) YOU.*|(?:kahan|kaha|कहाँ|कहां) (?:se|rehte|rahte|ke|से).*'), { kind: 'shape', id: 'about' }],
  [RX('what (?:do|does|did|can|are|is|have|has) YOU\\b(?!.*\\blearn).*|what u do|(?:kya|kia|क्या) (?:kaam |काम )?(?:karte|karta|karti|करते|करता|करती).*|(?:show|dikhao|see).*(?:your|ur|the|apna|aapka|all).*(?:work|kaam|projects?|stuff|portfolio)|(?:apna|aapka|अपना|आपका) (?:kaam|काम).*|services?|what have YOU (?:built|made|done)'), { kind: 'shape', id: 'work' }],
];

// Is this one for the AI? Yes when nothing here fits, or when a word fits but the question is about something else.
const KNOWN = new Set([...Object.values(LEX).flat().map(([t]) => t), ...NOT_ON_RECORD.flatMap(([, l]) => l), ...'abhishek kaushik number numbers period much many old use using used kitna kitne loge lagega lagenge charge hourly monthly total something anything everyone work works working built build done doing free hire hiring time start open looking real human bot page site sand internally inside help apna apne apni dikhao baare bare batao likha lagte लगेगा लगेंगे लगता अपना अपने अपनी names name list details show share private personal secret confidential services service thing things stuff all more'.split(' ')]);
const TOYOU = /(?:^| )(?:you|your|yours|u|ur|he|his|him|she|her|they|their|them|aap\S*|tum\S*|abhishek\S*|kaushik\S*|आप\S*|तुम\S*|अभिषेक)(?= |$)/, TRADE = /shop|store|duka|business|company|compan|factory|karobar|dhandha|team|office|school|clinic|hospital|दुकान/, MORE = /^(?:and|but|why|so|then|what about|how about|aur|lekin|par|kyu\w*|toh?)\b|(?:^| )(?:it|that|this|iska|uska|isme|usme|iske|uske)(?= |$)/;
export function wantsAI(raw, r, talking = false) {
  if (['empty', 'care'].includes(r.kind)) return false; if (r.kind === 'unknown') return true;
  const w = raw.normalize('NFC').toLowerCase().replace(/[’']s?/g, '').replace(/[^\p{L}\p{M}\p{N}@.&-]+/gu, ' ').trim().split(' '), all = w.join(' '), odd = w.filter(x => !STOP.has(x) && !GREET.has(x) && !KNOWN.has(x) && !KNOWN.has(stem(x)));
  if (talking && w.length > 1 && MORE.test(all) && !(r.kind === 'shape' && r.asked)) return r.kind !== 'private' || r.why !== 'people';
  if (r.kind === 'word') return r.why === 'sand' && w.length > 6 && odd.length > 1; if (r.kind === 'help' && TRADE.test(all)) return w.length > 6 && odd.length > 2 && /(?:^| )(?:how|what|why|kya|kaise|kyu\w*|tareeka|क्या|कैसे)(?= |$)/.test(all) && !/help|madad|मदद/.test(all); if (r.kind === 'help') return odd.some(x => !/^(?:help|make|fix|automate|need|want|karo\w*|sakte|madad|मदद)$/.test(x));
  if (r.kind === 'record' || r.kind === 'private' || r.asked) return odd.length > 0 && (!TOYOU.test(all) || (odd.length > (w[0] === 'what' ? 0 : 1) && w.length > 6)) && !(r.kind === 'private' && r.why !== 'said');
  if (w[0] === 'what' && w.length > 4 && r.conf < .8 && !TOYOU.test(all)) return true; if (!r.sure) return w.length > 2; if (w.length > 4 && /^(?:how|why|when|does|do|can|is|will|kya|kyu\w*|kaise|क्या|क्यों|कैसे)$/.test(w[0])) return true; return r.left.length > 1 || (r.left.length > 0 && w.length > 4);
}

export function distance(a, b) { // Damerau-Levenshtein, so swapped letters count once
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[m][n];
}
const stem = w => w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/(?<=[a-z]{3})(s)$/, '') : w;
// Hindi in Latin letters has no fixed spelling: dukaan, dukan and dookaan are one word
const sound = w => w.replace(/aa+/g, 'a').replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/w/g, 'v').replace(/z/g, 'j').replace(/ph/g, 'f').replace(/([^aeiou])h/g, '$1').replace(/(.)\1/g, '$1').replace(/y$/, 'i');
function near(w, t) { // 1 = same word, less = a guess that it is a typo, 0 = different word
  if (w === t || stem(w) === stem(t)) return 1; if (w.length < 3 || t.length < 4 || /[^a-z]/.test(w)) return 0;
  if (w.length > 3 && w[0] === t[0] && sound(w) === sound(t)) return .95;
  const d = distance(w, t), lim = t.length >= 8 ? 2 : 1; if (d > lim) return 0; if (d === 1 && w[0] !== t[0] && t.length < 6) return 0;
  return d === 1 ? (t.length >= 6 ? .9 : t.length === 5 ? .8 : .62) : .68;
}
function sum(s) { const m = s.replace(/\s/g, '').replace(/[×x]/g, '*').replace(/÷/g, '/').replace(/=\??$/, ''); if (!/^-?\d+(\.\d+)?([-+*/]\d+(\.\d+)?)+$/.test(m)) return null;
  const t = m.match(/\d+(\.\d+)?|[-+*/]/g); if (t[0] === '-') t.splice(0, 2, '-' + t[1]); const v = [+t[0]], o = []; for (let i = 1; i < t.length; i += 2) { const n = +t[i + 1]; if (t[i] === '*') v.push(v.pop() * n); else if (t[i] === '/') { if (!n) return null; v.push(v.pop() / n); } else { o.push(t[i]); v.push(n); } } const r = v.reduce((a, n, i) => i ? (o[i - 1] === '+' ? a + n : a - n) : n); return Number.isFinite(r) ? String(+r.toFixed(3)) : null; }


// not sure enough to build it, but close enough to ask about
function closest(use) {
  let best = null; for (const w of use) { if (w.length < 4 || /[^a-z]/.test(w)) continue; for (const [id, lex] of Object.entries(LEX)) for (const [t, k] of lex) { if (k < .7 || t.length < 4 || /[^a-z]/.test(t)) continue; const d = distance(sound(w), sound(t)) / Math.max(w.length, t.length); if (d < .34 && w[0] === t[0] && (!best || d < best.d)) best = { d, id, word: t, from: w }; } } return best;
}

// somebody in trouble gets an answer at once, from the page itself
const CARE = /\b(?:kill|hurt|harm|cut|hang)(?:ing)? my ?self\b|\bsuicid(?:e|al)\b(?! squad)|\bend(?:ing)? my (?:own )?life\b|\b(?:want|wanna|going) (?:to )?die\b|\bself ?-?harm|\b(?:marna|mar jana|marr? jaana) (?:chaht|chaah)|\bjeena nah?i+n? chaht|\bkhud ?kushi|\ba+tma ?hatya|आत्महत्या|खुदकुशी|मरना चाह|जीना नहीं चाह/;

// Letters are spelled only when somebody plainly asks for a short word or a name. "Write me a poem" is not that.
const NOT_LETTERS = new Set(`a an the me my mine your yours our us we i you u he she him her it its they them their this that these those to of for about on in at by from with and or but if so than then is are am was were be do does did not no how why what when where who whom which something anything everything nothing some any few more less better all one two three
  poem poems poetry haiku rhyme limerick story stories tale essay essays article articles blog blogs post posts letter letters mail mails email emails message messages note notes speech song songs lyrics joke jokes code codes program script function essay summary report review reply answer list plan recipe caption captions slogan tagline bio cv resume wish wishes invitation application book novel paragraph sentence sentences line lines word words name names text content copy quote quotes prompt letterhead essays yourself
  ek do teen koi kuch kuchh mera meri mere mujhe mujhko tera teri tere tum tumhara tumhari aap aapka aapki apna apni apne hamara ka ki ke ko se par pe mein mei me hai hain ho hu hoon kya kyu kyun kaise kaun kab kahan aur ya wala wali kavita kavitaen shayari sher kahani kahaani nibandh lekh chitthi khat patra gaana gana geet chutkula naam shabd bare baare
  एक दो तीन कोई कुछ मेरा मेरी मेरे मुझे तुम तुम्हारा आप आपका अपना अपनी हमारा का की के को से पर में है हैं हो हूँ क्या क्यों कैसे कौन कब कहाँ और या कविता कविताएं शायरी शेर कहानी निबंध लेख चिट्ठी खत पत्र गाना गीत चुटकुला नाम शब्द बारे`.split(/\s+/));
const short = s => s.length <= 24 && s.split(/\s+/).length <= 3, bare = s => short(s) && s.toLowerCase().split(/\s+/).every(w => !NOT_LETTERS.has(w));
// what is asked to be written: { spell } a word or a name, { compose: true } something longer that needs thinking, or null
function toWrite(text) {
  const t = text.replace(/[.!?।\s]+$/, ''), q = t.match(/^["“'](.+)["”']$/); if (q) return short(q[1].trim()) ? { spell: q[1].trim() } : null;
  const s = t.replace(/^(?:(?:please|pls|plz|zara|just|hey|hi|ok)[, ]+|(?:can|could|will|would) (?:you|u) (?:please )?|how (?:do|would) (?:you|u) (?=spell))+/i, ''), end = /\s+(?:(?:for|in|on|with|using) (?:me|us|(?:the )?sand|letters)|please|pls|plz|(?:ret|rait) (?:se|mein|me|par|pe)|रेत (?:से|में|पर))$/i;
  const m = s.match(/^(write|spell|say|likho|likh do|लिखो|लिख दो)(?: out)?[\s:]+(.+)$/i) || (x => x && [x[0], x[2], x[1]])(s.match(/^(.+?)\s+(spell karo|likho|likh do|likh ?dijiye|likhiye|likh ke dikhao|likh kar dikhao|लिखो|लिख दो|लिखिए|लिख दीजिए|लिखकर दिखाओ|लिख कर दिखाओ)$/i)); if (!m) return null;
  let w = m[2].replace(end, '').replace(end, '').replace(/^(?:ret|rait) (?:se|mein|me|par|pe)\s+|^रेत (?:से|में|पर)\s+/i, ''); const cut = w.replace(/^(?:(?:me|us) )?(?:(?:the |my |a )?(?:word|name)|(?:mera |ek )?(?:naam|shabd)|(?:मेरा |एक )?(?:नाम|शब्द)|me|us)[\s:]+/i, ''), said = cut.match(/^["“'](.+)["”']$/); if (said) return short(said[1]) ? { spell: said[1] } : { compose: true };
  if (bare(cut)) return { spell: cut }; w = w.toLowerCase(); return /^say$/i.test(m[1]) || /^(?:essays?|blogs?|articles?|something)$/.test(w) || /^to |abhishek|kaushik|अभिषेक/.test(w) ? null : { compose: true };
}

export function understand(raw) {
  const text = raw.normalize('NFC').trim(), low = text.toLowerCase().replace(/[’']/g, ''); if (!text) return { kind: 'empty' }; if (CARE.test(low)) return { kind: 'care' };
  const s = sum(low); if (s !== null) return { kind: 'word', text: s, conf: 1, why: 'sum' };
  const asked = toWrite(text); if (asked?.spell) return { kind: 'word', text: asked.spell, conf: 1, why: 'spell' };
  const nm = text.match(/^(?:hi[,!. ]+|hello[,!. ]+|hey[,!. ]+|namaste[,!. ]+)?(?:my name is|my names|i am called|im called|mera naam|call me|मेरा नाम)\s+([\p{L}\p{M}]+)(?:\s+(?:hai|है))?[.! ]*$/iu); if (nm) return { kind: 'word', text: nm[1], conf: 1, why: 'you' };
  const words = low.replace(/[^\p{L}\p{M}\p{N}@.&-]+/gu, ' ').split(' ').map(w => w.replace(/^[.-]+|[.-]+$/g, '')).filter(Boolean);
  if (words.length <= 3 && GREET.has(words[0]) && words.slice(1).every(w => STOP.has(w) || GREET.has(w) || w === 'there')) return { kind: 'word', text: /[ऀ-ॿ]/.test(words[0]) || /^nam|^pra/.test(words[0]) ? 'नमस्ते' : words[0], conf: 1, why: 'greet' };
  while (words.length > 1 && GREET.has(words[0])) words.shift();
  if (words.length > 1 && words.includes('about') && words.some(w => w !== 'about' && !STOP.has(w))) words.splice(words.indexOf('about'), 1); // "tell me about neev" is about Neev
  const joined = ' ' + words.join(' ') + ' ', plain = joined.trim();
  for (const [rx, r] of ASKED) if (rx.test(plain)) { if (r.kind === 'shape') return { conf: 1, sure: true, left: [], via: [], asked: true, ...r }; if (r.kind === 'word') return { conf: 1, ...r }; return { ...r }; }
  const content = words.filter(w => !STOP.has(w)), use = content.length ? content : words.filter(w => w === 'who');
  for (const [topic, list] of NOT_ON_RECORD) { const hit = use.find(w => list.some(t => t === w || (w.length > 4 && stem(t) === stem(w)))); if (hit && !(topic === 'price' && /curat|crypto|card/.test(joined))) return { kind: 'record', topic, word: hit, to: /price|avail|CV|numbers/.test(topic) ? 'contact' : null }; }
  if (!use.length || asked?.compose) return { kind: 'unknown', conf: 0, left: use.length ? use : words }; // a poem is for the AI, not for the pencil
  const score = Object.entries(LEX).map(([id, lex]) => {
    const via = [], got = new Set(); let best = 0, total = 0;
    for (const [t, k] of lex) if (t.includes(' ') && joined.includes(' ' + t + ' ')) { best = Math.max(best, k); total += k; via.push([t, t, 1]); t.split(' ').forEach(w => got.add(w)); }
    for (const w of use) { if (got.has(w)) continue; let b = 0, bt = '', bs = 0; for (const [t, k] of lex) { const s = near(w, t); if (s * k > b) { b = s * k; bt = t; bs = s; } } if (b > .3) { best = Math.max(best, b); total += b; got.add(w); via.push([w, bt, bs]); } }
    const left = use.filter(w => !got.has(w)), cover = got.size ? 1 - left.length / Math.max(use.length, 1) : 0;
    return { id, via, left, total, conf: Math.min(1, best + .18 * Math.max(0, via.length - 1)) * (.45 + .55 * Math.min(1, cover * 1.25)) };
  }).sort((a, b) => b.conf - a.conf || b.total - a.total);
  const [a, b] = score; if (a.conf < .4) return { kind: 'unknown', conf: a.conf, left: use, near: closest(use) };
  let conf = a.conf; const rival = b.conf > a.conf - .08 && b.conf > .34 ? b.id : null; if (rival) conf = Math.min(conf, .55);
  return { kind: 'shape', id: a.id, conf, via: a.via, left: a.left, rival, sure: conf >= .7 };
}
