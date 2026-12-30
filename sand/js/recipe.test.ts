import { describe, expect, it } from 'vitest';
import { check, clean, layout, MAX } from './recipe.js';
import { Build, SHAPES } from './shapes.js';

const part = (more: object) => ({ kind: 'box', size: [1, 1, 1], at: [0, 0.5, 0], color: 'leaf', ...more });
const texts = (rec: { parts: { kind: string }[] } | null) => rec?.parts.filter((p) => p.kind === 'text').length ?? 0;

describe('what an answer may build', () => {
  it('counts repeated words, and stops at a few', () => {
    const word = part({ kind: 'text', text: 'WWWWWWWWWWWWWW', size: [1, 1, 0.1], repeat: { how: 'row', count: 24, step: [1, 0, 0] } });
    const rec = { ground: 'sky', parts: [word, word, word, word, part({})], moves: [] };
    expect(MAX.texts).toBeLessThanOrEqual(6);
    expect(texts(clean(rec))).toBeLessThanOrEqual(MAX.texts);
    expect(texts(clean(rec))).toBeGreaterThan(0);
    expect(clean(rec)!.parts.some((p: { kind: string }) => p.kind === 'box')).toBe(true);
  });

  it.each([
    ['a lathe with no size', { kind: 'lathe', points: [[0, 0], [0, 0]] }],
    ['a lathe that is only its axis', { kind: 'lathe', points: [[0, 0], [0, 3]] }],
    ['a tube that goes nowhere', { kind: 'tube', size: [0.2], points: [[1, 1, 1], [1, 1, 1]] }],
  ])('drops %s', (_what, more) => {
    expect(check({ parts: [part(more)] })).toBeNull();
    expect(check({ parts: [part(more), part({})] })!.parts).toHaveLength(1);
  });

  it('keeps a real lathe and a real tube', () => {
    const parts = [part({ kind: 'lathe', points: [[0, 0], [1, 0], [0.5, 2]] }), part({ kind: 'tube', size: [0.2], points: [[0, 0, 0], [1, 1, 1]] })];
    expect(check({ parts })!.parts).toHaveLength(2);
  });

  it('never hands the graphics card a number that is not one', () => {
    const flat = new Build();
    flat.lathe([[0, 0], [0, 0]], { c: 'leaf' });
    for (const made of [flat.finish(4096), new Build().finish(4096)]) {
      expect([...made.tar].every(Number.isFinite)).toBe(true);
    }
    const thin = SHAPES.recipe(4096, { rec: { parts: [part({ kind: 'lathe', points: [[0, 0], [0.001, 0], [0, 0.001]] }), part({ size: [0, 0, 1] })] }, small: false });
    expect([...thin.tar].every(Number.isFinite)).toBe(true);
    expect(thin.size.every(Number.isFinite)).toBe(true);
  });

  it('measures a word without drawing it', () => {
    let drawn = 0;
    const measure = { width: 100, actualBoundingBoxLeft: 0, actualBoundingBoxRight: 99 };
    class Canvas {
      getContext() {
        return { measureText: () => measure, fillText: () => void drawn++, getImageData: () => void drawn++ };
      }
    }
    Object.assign(globalThis, { OffscreenCanvas: Canvas });
    try {
      const build = new Build();
      expect(build.wide('AB')).toBeCloseTo(1, 1);
      expect([drawn, build.parts.length]).toEqual([0, 0]);
    } finally {
      Reflect.deleteProperty(globalThis, 'OffscreenCanvas');
    }
  });

  it('gives up on a shape that takes too long', () => {
    let now = 0;
    const parts = Array.from({ length: 30 }, () => part({}));
    expect(() => SHAPES.recipe(4096, { rec: { parts }, small: false }, () => (now += 400))).toThrow(/too long/);
  });

  it('still lays out an ordinary answer', () => {
    const l = layout(clean({ ground: 'sky', parts: [part({ size: [3, 1, 1] }), part({ kind: 'text', text: 'CHAI', size: [2, 0.5, 0.1], at: [0, 0.5, 0.6] })] })!);
    expect(texts(l)).toBe(1);
  });
});
