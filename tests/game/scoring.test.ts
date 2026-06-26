import { describe, it, expect } from 'vitest';
import { EXTRA_LIFE_SCORE } from '../../src/constants';
import type { GameEvent } from '../../src/game/events';
import { applyEventToScore } from '../../src/game/systems/scoring';

const fresh = (): { score: number; extraLifeAwarded: boolean } => ({
  score: 0,
  extraLifeAwarded: false,
});

const pelletEvent: GameEvent = { kind: 'PelletEaten', tile: { x: 0, y: 0 } };
const powerEvent: GameEvent = { kind: 'PowerPelletEaten', tile: { x: 0, y: 0 } };
const fruitEvent = (score: number): GameEvent => ({
  kind: 'FruitEaten',
  tile: { x: 0, y: 0 },
  score,
});
const ghostEvent = (chain: number): GameEvent => ({ kind: 'GhostEaten', chain });

describe('scoring', () => {
  it('pellets add 10 points each', () => {
    let s = fresh();
    ({ state: s } = applyEventToScore(s, pelletEvent));
    ({ state: s } = applyEventToScore(s, pelletEvent));
    expect(s.score).toBe(20);
  });

  it('power pellets add 50 points', () => {
    let s = fresh();
    ({ state: s } = applyEventToScore(s, powerEvent));
    expect(s.score).toBe(50);
  });

  it('fruit events add the per-event score', () => {
    let s = fresh();
    ({ state: s } = applyEventToScore(s, fruitEvent(700)));
    expect(s.score).toBe(700);
  });

  it('ghost chain awards 200/400/800/1600 for chain 1..4', () => {
    let s = fresh();
    const seq = [1, 2, 3, 4];
    const expected = [200, 600, 1400, 3000];
    seq.forEach((chain, i) => {
      ({ state: s } = applyEventToScore(s, ghostEvent(chain)));
      expect(s.score).toBe(expected[i]);
    });
  });

  it('awards an extra life when crossing the 10,000 threshold exactly once', () => {
    let s: { score: number; extraLifeAwarded: boolean } = { score: 9990, extraLifeAwarded: false };
    let result = applyEventToScore(s, pelletEvent);
    s = result.state;
    expect(result.awardedExtraLife).toBe(true);
    expect(s.extraLifeAwarded).toBe(true);
    expect(s.score).toBeGreaterThanOrEqual(EXTRA_LIFE_SCORE);

    result = applyEventToScore(s, fruitEvent(5000));
    expect(result.awardedExtraLife).toBe(false);
  });

  it('does not double-award the extra life if the score later passes 10k again', () => {
    let s: { score: number; extraLifeAwarded: boolean } = {
      score: 10000,
      extraLifeAwarded: true,
    };
    ({ state: s } = applyEventToScore(s, fruitEvent(5000)));
    expect(s.extraLifeAwarded).toBe(true);
  });
});
