import { describe, it, expect } from 'vitest';
import { computeElroyStage } from '../../src/game/systems/elroy';

describe('Cruise Elroy', () => {
  it('stage 0 when pellets remaining exceeds stage 1 threshold (L1: 20)', () => {
    expect(computeElroyStage(1, 100, false)).toBe(0);
  });

  it('stage 1 at the L1 threshold of 20 pellets remaining', () => {
    expect(computeElroyStage(1, 20, false)).toBe(1);
  });

  it('stage 2 at 10 pellets remaining on L1', () => {
    expect(computeElroyStage(1, 10, false)).toBe(2);
  });

  it('suspended returns 0 regardless of pellet count', () => {
    expect(computeElroyStage(1, 5, true)).toBe(0);
  });
});
