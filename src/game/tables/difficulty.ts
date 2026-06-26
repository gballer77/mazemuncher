import type { Difficulty } from '../../types';

export type DifficultyModifiers = {
  ghostSpeedMultiplier: number;
  frightenedDurationMultiplier: number;
  elroyThresholdMultiplier: number;
};

export function getDifficultyModifiers(difficulty: Difficulty): DifficultyModifiers {
  switch (difficulty) {
    case 'easy':
      return {
        ghostSpeedMultiplier: 0.85,
        frightenedDurationMultiplier: 1.2,
        elroyThresholdMultiplier: 0.7,
      };
    case 'hard':
      return {
        ghostSpeedMultiplier: 1.15,
        frightenedDurationMultiplier: 0.8,
        elroyThresholdMultiplier: 1.3,
      };
    case 'normal':
    default:
      return {
        ghostSpeedMultiplier: 1.0,
        frightenedDurationMultiplier: 1.0,
        elroyThresholdMultiplier: 1.0,
      };
  }
}
