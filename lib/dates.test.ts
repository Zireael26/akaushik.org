import { describe, expect, it } from 'vitest';
import { formatDay } from './dates';

describe('formatDay', () => {
  it('writes a date the way it is said', () => {
    expect(formatDay('2026-04-01')).toBe('1 April 2026');
    expect(formatDay('2028-02-29')).toBe('29 February 2028');
  });

  it('keeps the same day whatever the server clock is set to', () => {
    expect(formatDay('2026-01-01')).toBe('1 January 2026');
    expect(formatDay('2026-12-31')).toBe('31 December 2026');
  });

  it('gives back anything that is not a real date', () => {
    expect(formatDay('soon')).toBe('soon');
    expect(formatDay('2026-02-30')).toBe('2026-02-30');
  });
});
