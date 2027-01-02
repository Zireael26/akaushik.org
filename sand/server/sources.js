// Everything the AI may say about Abhishek, by id. Only what is in FACTS.md is written here: change that first, then this.
// The essays come from one generated file. Run: node make-essays.mjs <folder with the posts>
import { ESSAYS } from './essays.js';
// When this page moves into the real site, set-site.mjs changes SITE (to '' for same-site links).
export const SITE = '';
const NAMES = { about: 'About', contact: 'Contact', neev: 'Neev', vericite: 'VeriCite', bluehost: 'Bluehost AI Builder', curat: 'curat.money', trellis: 'Trellis', effisite: 'EffiSite', clusterbid: 'ClusterBid', studios: 'The small studios' };
// every address an answer may point to. The AI can only name an id.
export const link = id => NAMES[id] ? { label: NAMES[id], url: '#' + id } : { label: 'Essay: ' + ESSAYS[id.slice(6)].title, url: SITE + '/writing/' + id.slice(6) };
export const SOURCES = {
  about: 'Abhishek Kaushik is an AI engineer based in India, with about six years in AI and platform engineering. Makes AI systems for businesses that have not met AI yet. Goes to the foundations: learned neural networks by building micrograd and makemore from scratch, not by watching. Cares about systems that tell the truth about what they know. The work is seven things: Neev, VeriCite, Bluehost AI Builder, curat.money, Trellis, EffiSite and ClusterBid.',
  contact: 'Email hello@akaushik.org. GitHub: github.com/Zireael26. LinkedIn: linkedin.com/in/abhishek26k. X: x.com/abhi2601k. The page has no prices, availability, CV or phone number.',
  neev: 'Neev (onneev.com). Abhishek is the founder: product, architecture, build. Orders in Indian distribution arrive as WhatsApp messages, Hinglish voice notes and handwritten chits, change during packing, and reach accounts as a different number. Neev helps FMCG, pharma and dairy distributors track what was ordered, what shipped and what is still owed.',
  vericite: 'VeriCite (vericite.ai). Abhishek is the founder and works on retrieval. An assistant for schools and institutions that answers only from their own documents, cites the page, and says so when the answer is not there.',
  bluehost: 'Bluehost AI Builder (bluehost.com/ai-builder). Abhishek is a senior AI engineer there, ongoing, and is responsible for the whole AI Builder experience. Describe a website or an app in plain words, and it is built and put live; keep changing it by chat. The team built it in under 40 days. It stands on an agents framework, which runs the builder agent and others, a shared AI gateway, and a credit system. How any of these work inside is private.',
  curat: 'curat.money. Abhishek is CTO and co-founder. A site that compares crypto cards side by side, up to four at a time. A card page lists fees, custody type and regions, and writes "not disclosed" where a detail is missing. The site is in beta and says some details may be out of date. Never say its data is complete, current, independent or checked.',
  trellis: 'Trellis. Abhishek is the creator. Shared rules, checks and merge gates that keep many AI coding agents honest across many projects.',
  effisite: 'EffiSite (geteffisite.com). Abhishek is CTO and co-founder. Construction site management: one record of material from the gate to the desk. It is early. Whether it has customers, pilots or results is not on record here: say that, never that there are none.',
  clusterbid: 'ClusterBid (clusterbid.com). Abhishek is CTO and co-founder. GPU compute brokerage. AI inference is a second product: it is built and goes live soon, but it is not live yet. It is early. Whether it has customers, volume or results is not on record here: say that, never that there are none.',
  studios: 'Seven small studios: Dime Signature, Factor of Awe, Halo Slip, Hello Wafer, Monsoon & Mast, Pebble Pockets, Peer Reps. Nothing more about them is on record here.',
  ...Object.fromEntries(Object.entries(ESSAYS).map(([slug, e]) => ['essay-' + slug, 'Essay by Abhishek ("I" is Abhishek), "' + e.title + '". ' + e.text])),
};
