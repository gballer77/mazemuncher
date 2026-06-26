import { describe, it, expect } from 'vitest';
import { FIXED_FPS } from '../../src/constants';
import { createModeCycleState, tickModeCycle } from '../../src/game/systems/mode-cycle';

describe('mode cycle', () => {
  it('starts in scatter for level 1', () => {
    const cycle = createModeCycleState(1);
    expect(cycle.currentMode).toBe('scatter');
    expect(cycle.phaseIndex).toBe(0);
  });

  it('transitions scatter -> chase after 7 seconds on level 1', () => {
    const cycle = createModeCycleState(1);
    for (let i = 0; i < 7 * FIXED_FPS - 1; i += 1) {
      tickModeCycle(cycle, false);
    }
    expect(cycle.currentMode).toBe('scatter');
    expect(cycle.reverseRequested).toBe(false);
    tickModeCycle(cycle, false);
    expect(cycle.currentMode).toBe('chase');
    expect(cycle.reverseRequested).toBe(true);
  });

  it('does not advance while suspended (frightened mode pause)', () => {
    const cycle = createModeCycleState(1);
    for (let i = 0; i < 1000; i += 1) tickModeCycle(cycle, true);
    expect(cycle.currentMode).toBe('scatter');
    expect(cycle.phaseIndex).toBe(0);
  });

  it('ends in indefinite chase', () => {
    const cycle = createModeCycleState(1);
    let safety = 60 * 60 * 10; // 10 minutes worth of ticks
    while (Number.isFinite(cycle.phaseFramesRemaining) && safety > 0) {
      tickModeCycle(cycle, false);
      safety -= 1;
    }
    expect(cycle.currentMode).toBe('chase');
    expect(cycle.phaseFramesRemaining).toBe(Number.POSITIVE_INFINITY);
  });

  it('emits a reverse request exactly on transition frames', () => {
    const cycle = createModeCycleState(1);
    let reverses = 0;
    for (let i = 0; i < 60 * 60 * 2; i += 1) {
      tickModeCycle(cycle, false);
      if (cycle.reverseRequested) reverses += 1;
      if (!Number.isFinite(cycle.phaseFramesRemaining)) break;
    }
    // Level 1 has 7 phase boundaries up to the final indefinite chase.
    expect(reverses).toBe(7);
  });
});
