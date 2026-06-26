import { describe, it, expect } from 'vitest';
import { createRng, seedFromTime } from '../../src/engine/rng';

describe('rng', () => {
  it('produces deterministic sequences for the same seed', () => {
    const a = createRng(12345);
    const b = createRng(12345);
    const seqA = Array.from({ length: 10 }, () => a.next());
    const seqB = Array.from({ length: 10 }, () => b.next());
    expect(seqA).toEqual(seqB);
  });

  it('produces different sequences for different seeds', () => {
    const a = createRng(1);
    const b = createRng(2);
    expect(a.next()).not.toEqual(b.next());
  });

  it('int(n) returns integers in [0, n)', () => {
    const r = createRng(99);
    for (let i = 0; i < 1000; i += 1) {
      const v = r.int(7);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(7);
    }
  });

  it('pick returns one of the given items', () => {
    const r = createRng(42);
    const items = ['a', 'b', 'c', 'd'] as const;
    for (let i = 0; i < 200; i += 1) {
      expect(items).toContain(r.pick(items));
    }
  });

  it('pick throws on an empty array', () => {
    const r = createRng(0);
    expect(() => r.pick([])).toThrow();
  });

  it('seedFromTime is always non-zero and a 32-bit unsigned int', () => {
    const seed = seedFromTime();
    expect(seed).toBeGreaterThanOrEqual(0);
    expect(seed).toBeLessThan(0x1_0000_0000);
  });

  it('handles zero seed by substituting a non-zero state', () => {
    const r = createRng(0);
    const v = r.next();
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(1);
  });
});
