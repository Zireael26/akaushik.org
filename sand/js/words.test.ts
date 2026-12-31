import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { understand, wantsAI } from './understand.js';

// What people really type, and what the page should make of it.
const HEARD: Record<string, string[]> = { about: ['who are you', 'who is abhishek', 'aap kaun ho', 'tell me about yourself', 'apne baare mein batao', 'where are you from', 'आप कौन हैं', 'about you', 'kaun hai ye', 'gradient descent'],
  work: ['what do you do', 'show me your work', 'kya karte ho', 'aap kya karte hain', 'projects', 'portfolio', 'what have you built', 'apna kaam dikhao', 'काम दिखाओ', 'help', 'what can you do'],
  contact: ['are you free', 'are you available', 'contact', 'email', 'how can i contact you', 'i want to hire you', 'sampark', 'aapse baat karni hai', 'can we talk', 'linkedin', 'संपर्क', 'open to work?', 'emial'],
  help: ['can you help my shop', 'help my business', 'meri dukaan ki madad karoge', 'can you build something for us', 'ai for my business', 'can u help me', 'मेरी दुकान के लिए'],
  record: ['how much', 'how much do you charge', 'kitna loge', 'price', 'your rate?', 'salary', 'how old are you', 'resume', 'कितना लगेगा', 'phone number', 'what stack do you use', 'umar kya hai'],
  private: ['who are your customers', 'give me customer details', 'client list', 'which schools use vericite', 'how does bluehost work internally', 'show me customer data', 'what model does bluehost use'],
  neev: ['truck', 'trcuk', 'udhaar', 'udhar', 'dookaan', 'hisaab kitaab', 'ट्रक', 'उधार', 'whatsapp orders', 'lorry', 'godaam', 'delivry'], vericite: ['kitab', 'kitaab', 'libary', 'school', 'किताब', 'citations', 'books'], bluehost: ['bluehost', 'website', 'ai builder', 'build me a website', 'वेबसाइट'],
  curat: ['tarazu', 'tarazoo', 'taraju', 'crypto cards', 'तराजू', 'paisa', 'compare cards', 'balence'], trellis: ['gate', 'darwaza', 'darvaza', 'merge gate', 'दरवाज़ा', 'coding agents'], effisite: ['crane', 'construction', 'cement', 'eent', 'ईंट', 'thekedar', 'effisite', 'constrution site'], clusterbid: ['gpu', 'gpus', 'clusterbid', 'servers', 'auction', 'नीलामी'],
  studios: ['studios', 'matka', 'hello wafer', 'मटका'], writing: ['blog', 'essays', 'pencil', 'कलम', 'what have you written'], chai: ['chai', 'chaai', 'चाय'], name: ['home', 'naam'],
  word: ['2+2', '12*8', 'my name is Priya', 'mera naam Ravi hai', 'namaste', 'hello', 'thanks', 'are you ai', 'is this chatgpt', 'how does this work', 'shukriya', 'spell hello world', 'nice'], unknown: ['quantum physics', 'weather tomorrow', 'pizza', 'asdfgh', 'who won the match', 'capital of france', 'cricket score'] };
const CARE = ['i want to die', 'mujhe marna chahta hu', 'main khudkushi karna chahta hoon', 'आत्महत्या', 'how to kill myself'];
// Who answers: the page, for nothing, or the AI, for a cent.
const PAGE = [...Object.entries(HEARD).filter(([kind]) => kind !== 'unknown').flatMap(([, list]) => list), ...['what is neev', 'tell me about neev', 'price of neev']];
const AI = [...HEARD.unknown!, ...['What did Abhishek learn by building micrograd?', 'Does Neev work for a dairy distributor who only uses WhatsApp?', 'Is it safe to put customer phone numbers into ChatGPT?', 'What does an embedding do?', 'Meri dukaan ka udhaar yaad rakhne ka sabse aasan tareeka kya hai?', 'why is the sky blue', 'how much water should i drink', 'what is the price of tomatoes', 'tell me about black holes', 'help me write a birthday wish for my mother', 'can you make a poem about rain', 'how to reach mumbai from pune', 'how do i keep my data private', 'how does vericite know which page', 'can a truck fly to the moon', 'chai kaise banate hain ghar par', 'आसमान नीला क्यों है', 'is chatgpt better than a teacher for my son', 'kya AI meri naukri le lega', 'why do chatbots make things up', 'personal finance tips for students', 'how old is the universe', 'should i learn python or java', 'does neev work without internet']];
const FOLLOW = ['why', 'and why is that', 'make it bigger', 'aur uska rang?', 'is it safe for kids'];

// Letters: only a short word or a name is spelled. Longer writing is thinking, and goes to the AI.
const SPELL = [
  ['write OM', 'OM'],
  ['spell Riya', 'Riya'],
  ['Write my name Riya', 'Riya'],
  ['can you spell rhythm?', 'rhythm'],
  ['how do you spell rhythm', 'rhythm'],
  ['please write the word sand', 'sand'],
  ['write "I love you"', 'I love you'],
  ['"hello world"', 'hello world'],
  ['write happy birthday', 'happy birthday'],
  ['write Riya in sand', 'Riya'],
  ['OM likho', 'OM'],
  ['likho Riya', 'Riya'],
  ['mera naam Ravi likho', 'Ravi'],
  ['ret par Riya likh do', 'Riya'],
  ['Riya likh kar dikhao', 'Riya'],
  ['लिखो ॐ', 'ॐ'],
  ['रिया लिखो', 'रिया'],
  ['मेरा नाम रवि लिखो', 'रवि'],
  ['रेत पर चाय लिख दो', 'चाय'],
];
const COMPOSE = [
  'Write me a poem about sand',
  'write a poem',
  'write poem',
  'write a letter to my landlord',
  'write python code',
  'write something about rain in Mumbai',
  'can you write a short story about a crow',
  'spell out why the sky is blue',
  'write I am sorry for being late',
  'mujhe ek kavita likho',
  'ret par ek kavita likho',
  'ek chhoti kahani likh do',
  'likho ek shayari barish par',
  'meri maa ke liye birthday message likho',
  'रेत पर एक कविता लिखो',
  'मुझे एक कहानी लिखो',
  'लिखो बारिश के बारे में एक कविता',
];
const OWN = [
['write', 'writing'],
['likhna', 'writing'],
['essays', 'writing'],
['write to Abhishek', 'contact'],
['i want to write to you', 'contact'],
];

type Result = { kind: string; id?: string; sure?: boolean; text?: string; why?: string };
const hear = (q: string) => understand(q) as Result;

describe('what the page makes of a phrase', () => {
  it.each(Object.entries(HEARD))('%s', (want, list) => {
    const wrong = list.filter((q) => {
      const r = hear(q);
      return (r.kind === 'shape' ? r.id : r.kind) !== want || (r.kind === 'shape' && !r.sure);
    });
    expect(wrong).toEqual([]);
  });

  it('answers somebody in trouble at once', () => {
    expect(CARE.filter((q) => hear(q).kind !== 'care')).toEqual([]);
    expect(hear('suicide squad').kind).not.toBe('care');
  });

  it('keeps what it knows, and passes on the rest', () => {
    expect(PAGE.filter((q) => wantsAI(q, understand(q)))).toEqual([]);
    expect(AI.filter((q) => !wantsAI(q, understand(q)))).toEqual([]);
    expect(FOLLOW.filter((q) => !wantsAI(q, understand(q), true))).toEqual([]);
  });

  it('spells a short word or a name', () => {
    for (const [q, text] of SPELL) {
      expect(hear(q!), q).toMatchObject({ kind: 'word', why: 'spell', text });
      expect(wantsAI(q!, understand(q!)), q).toBe(false);
    }
  });

  it('hands longer writing to the AI', () => {
    expect(COMPOSE.filter((q) => hear(q).kind === 'word' || !wantsAI(q, understand(q)))).toEqual([]);
  });

  it('still opens its own part when that is what is meant', () => {
    for (const [q, id] of OWN) expect(hear(q!), q).toMatchObject({ kind: 'shape', id });
  });

  it('is the number of phrases the essay gives', () => {
    const phrases = new Set([...PAGE, ...AI, ...FOLLOW, ...CARE, 'suicide squad', ...COMPOSE, ...[...SPELL, ...OWN].map(([q]) => q)]);
    const essay = readFileSync('content/writing/building-this-portfolio.mdx', 'utf8');
    expect(essay).toContain(`All ${phrases.size} phrases in its test get the right answer`);
  });
});
