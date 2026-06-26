import { describe, it, expect } from 'vitest';
import { FIXED_DT_MS, MAX_CATCH_UP_STEPS } from '../../src/constants';
import { stepLoopFixed } from '../../src/engine/loop';

describe('loop fixed-timestep accumulator', () => {
  it('produces zero updates when less than one fixed dt has elapsed', () => {
    const state = { accumulator: 0, last: 0 };
    let updates = 0;
    const steps = stepLoopFixed(state, FIXED_DT_MS / 2, () => {
      updates += 1;
    });
    expect(updates).toBe(0);
    expect(steps).toBe(0);
  });

  it('produces exactly one update per accumulated fixed dt', () => {
    const state = { accumulator: 0, last: 0 };
    let updates = 0;
    // Add a tiny epsilon to avoid floating-point boundary where 3 * dt
    // numerically rounds to < 3 ticks of accumulator.
    stepLoopFixed(state, FIXED_DT_MS * 3 + 0.5, () => {
      updates += 1;
    });
    expect(updates).toBe(3);
  });

  it('caps catch-up steps at MAX_CATCH_UP_STEPS', () => {
    const state = { accumulator: 0, last: 0 };
    let updates = 0;
    stepLoopFixed(state, 1000, () => {
      updates += 1;
    });
    expect(updates).toBe(MAX_CATCH_UP_STEPS);
  });

  it('drops accumulator when capped to avoid death spiral', () => {
    const state = { accumulator: 0, last: 0 };
    stepLoopFixed(state, 1000, () => {});
    expect(state.accumulator).toBeLessThanOrEqual(FIXED_DT_MS);
  });

  it('passes the dt argument to update', () => {
    const state = { accumulator: 0, last: 0 };
    const dts: number[] = [];
    stepLoopFixed(state, FIXED_DT_MS * 2, (dt) => dts.push(dt));
    expect(dts.every((dt) => dt === FIXED_DT_MS)).toBe(true);
  });
});
