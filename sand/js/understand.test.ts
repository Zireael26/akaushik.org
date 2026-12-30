import { describe, expect, it } from 'vitest';
import { understand, wantsAI } from './understand.js';

type Heard = { kind: string; text?: string; why?: string; id?: string };
const heard = (q: string) => understand(q) as Heard;

describe('spelling a word in sand', () => {
  it.each([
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
  ])('%s', (q, text) => {
    expect(heard(q)).toMatchObject({ kind: 'word', why: 'spell', text });
    expect(wantsAI(q, understand(q))).toBe(false);
  });
});

describe('writing that needs thinking goes to the AI', () => {
  it.each([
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
  ])('%s', (q) => {
    expect(heard(q).kind).not.toBe('word');
    expect(wantsAI(q, understand(q))).toBe(true);
  });
});

it.each([
  ['write', 'writing'],
  ['likhna', 'writing'],
  ['essays', 'writing'],
  ['write to Abhishek', 'contact'],
  ['i want to write to you', 'contact'],
])('"%s" still opens the page\'s own part', (q, id) => {
  expect(heard(q)).toMatchObject({ kind: 'shape', id });
});
