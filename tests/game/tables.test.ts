import { describe, it, expect } from 'vitest';
import { FIXED_FPS } from '../../src/constants';
import { getLevelSpeeds, applyDifficultyMultiplier } from '../../src/game/tables/speeds';
import { getFrightenedDurationFrames, getModeCycle } from '../../src/game/tables/modes';
import { getPenDots } from '../../src/game/tables/pen-dots';
import { getElroyThresholds } from '../../src/game/tables/elroy';
import { getFruitForLevel } from '../../src/game/tables/fruits';

describe('speed table', () => {
  it('level 1 player normal = 80% of base', () => {
    expect(getLevelSpeeds(1).playerNormal).toBeCloseTo(0.8);
  });

  it('level 5+ player runs faster than ghosts', () => {
    const s = getLevelSpeeds(5);
    expect(s.playerNormal).toBeGreaterThan(s.ghostNormal);
  });

  it('difficulty multiplier scales ghost speeds, not the player', () => {
    const base = getLevelSpeeds(1);
    const easy = applyDifficultyMultiplier(base, 0.85);
    expect(easy.ghostNormal).toBeCloseTo(base.ghostNormal * 0.85);
    expect(easy.playerNormal).toBe(base.playerNormal);
  });
});

describe('mode cycle table', () => {
  it('level 1 starts with scatter 7s, chase 20s', () => {
    const phases = getModeCycle(1);
    expect(phases[0]?.mode).toBe('scatter');
    expect(phases[0]?.durationFrames).toBe(7 * FIXED_FPS);
    expect(phases[1]?.mode).toBe('chase');
    expect(phases[1]?.durationFrames).toBe(20 * FIXED_FPS);
  });

  it('every level ends with an indefinite chase', () => {
    for (const level of [1, 3, 5, 12]) {
      const phases = getModeCycle(level);
      expect(phases[phases.length - 1]?.mode).toBe('chase');
      expect(phases[phases.length - 1]?.durationFrames).toBe(Number.POSITIVE_INFINITY);
    }
  });

  it('frightened duration shortens with level and reaches 0 eventually', () => {
    expect(getFrightenedDurationFrames(1)).toBeGreaterThan(getFrightenedDurationFrames(5));
    expect(getFrightenedDurationFrames(17)).toBe(0);
  });
});

describe('pen-dots table', () => {
  it('level 1: pinky 0, inky 30, clyde 60', () => {
    const d = getPenDots(1);
    expect(d.pinky).toBe(0);
    expect(d.inky).toBe(30);
    expect(d.clyde).toBe(60);
  });

  it('level 5+ force-exit timer drops to 3 seconds', () => {
    expect(getPenDots(5).forceExitFrames).toBe(3 * FIXED_FPS);
  });
});

describe('elroy table', () => {
  it('level 1: stage 1 at 20 pellets, stage 2 at 10', () => {
    expect(getElroyThresholds(1)).toEqual({ stage1Threshold: 20, stage2Threshold: 10 });
  });

  it('high levels have higher thresholds (more aggressive)', () => {
    expect(getElroyThresholds(10).stage1Threshold).toBeGreaterThan(
      getElroyThresholds(1).stage1Threshold,
    );
  });
});

describe('fruit table', () => {
  it('returns the correct fruit and score per level', () => {
    expect(getFruitForLevel(1)).toEqual({ kind: 'cherry', score: 100 });
    expect(getFruitForLevel(2)).toEqual({ kind: 'strawberry', score: 300 });
    expect(getFruitForLevel(7)).toEqual({ kind: 'melon', score: 1000 });
    expect(getFruitForLevel(99)).toEqual({ kind: 'key', score: 5000 });
  });
});
