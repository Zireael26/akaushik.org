import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { THREE_BUNDLE, threeBundle } from './three-bundle.mjs';

it('the three.js bundle is exactly what the published package builds to, with no hand edits', async () => {
  const { devDependencies } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  expect(devDependencies.three).toMatch(/^\d+\.\d+\.\d+$/);
  // compared as a yes or no: a failure must not print half a megabyte
  const same = (await threeBundle()) === readFileSync(THREE_BUNDLE, 'utf8');
  expect(same, 'run node scripts/three-bundle.mjs and look at what changed').toBe(true);
});
