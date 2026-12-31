// What I can be hired for. The front page, /about, llms-full.txt and the site search read this file.

export type Service = { title: string; body: string };

export const SERVICES_HEADING = 'What I can help with';

export const SERVICES_INTRO =
  'Write to me in plain words. You don’t need to know which kind of AI you want, or whether you want any.';

export const SERVICES: ReadonlyArray<Service> = [
  {
    title: 'Build something new',
    body: 'You know the problem and nobody has built the thing yet. I look at how the work is done today, then write down what I would build. You can say no to that before there is any code.',
  },
  {
    title: 'Fix something that half works',
    body: 'It was fine in the demo and it lets you down on a normal Tuesday. I measure it before I change anything, and the tests stay with you afterwards.',
  },
  {
    title: 'Make coding agents safe for your team',
    body: 'Your team ships code with AI agents and nobody quite trusts the result. I put checks in the way of bad work, starting with the fewest that will do.',
  },
];
