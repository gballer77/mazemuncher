import { describe, it, expect } from 'vitest';
import { getDifficultyModifiers } from '../../src/game/tables/difficulty';

describe('difficulty modifiers', () => {
  it('easy slows ghosts and lengthens frightened mode', () => {
    const e = getDifficultyModifiers('easy');
    expect(e.ghostSpeedMultiplier).toBeLessThan(1);
    expect(e.frightenedDurationMultiplier).toBeGreaterThan(1);
  });

  it('hard speeds ghosts and shortens frightened mode', () => {
    const h = getDifficultyModifiers('hard');
    expect(h.ghostSpeedMultiplier).toBeGreaterThan(1);
    expect(h.frightenedDurationMultiplier).toBeLessThan(1);
  });

  it('normal is 1.0 across the board', () => {
    const n = getDifficultyModifiers('normal');
    expect(n.ghostSpeedMultiplier).toBe(1);
    expect(n.frightenedDurationMultiplier).toBe(1);
    expect(n.elroyThresholdMultiplier).toBe(1);
  });
});
