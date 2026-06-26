import { describe, it, expect } from 'vitest';
import { computeIntegerScale } from '../../src/engine/renderer';

describe('renderer integer scaling', () => {
  it('returns a whole number factor that fits the viewport', () => {
    const scale = computeIntegerScale(1920, 1080);
    expect(Number.isInteger(scale)).toBe(true);
    expect(224 * scale).toBeLessThanOrEqual(1920 - 32);
    expect(288 * scale).toBeLessThanOrEqual(1080 - 32);
  });

  it('returns at least 1 even on cramped viewports', () => {
    const scale = computeIntegerScale(100, 100);
    expect(scale).toBeGreaterThanOrEqual(1);
  });

  it('scale grows as the viewport grows', () => {
    const a = computeIntegerScale(800, 600);
    const b = computeIntegerScale(1920, 1080);
    expect(b).toBeGreaterThanOrEqual(a);
  });

  it('never returns a fractional scale', () => {
    for (let w = 300; w <= 2000; w += 73) {
      for (let h = 400; h <= 2000; h += 91) {
        const s = computeIntegerScale(w, h);
        expect(Number.isInteger(s)).toBe(true);
      }
    }
  });
});
