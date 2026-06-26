import { describe, it, expect } from 'vitest';
import { cutsceneForCompletedLevel } from '../../src/game/cutscenes/cutscene-runner';

describe('cutscene trigger', () => {
  it('returns the matching cutscene id only after levels 2, 5, and 9', () => {
    expect(cutsceneForCompletedLevel(1)).toBeNull();
    expect(cutsceneForCompletedLevel(2)).toBe('after-2');
    expect(cutsceneForCompletedLevel(3)).toBeNull();
    expect(cutsceneForCompletedLevel(5)).toBe('after-5');
    expect(cutsceneForCompletedLevel(9)).toBe('after-9');
    expect(cutsceneForCompletedLevel(10)).toBeNull();
  });
});
