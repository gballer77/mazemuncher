import {
  EXTRA_LIFE_SCORE,
  POINTS_PER_PELLET,
  POINTS_PER_POWER_PELLET,
} from '../../constants';
import type { GameEvent } from '../events';

export type ScoreState = {
  score: number;
  extraLifeAwarded: boolean;
};

export function applyEventToScore(state: ScoreState, event: GameEvent): {
  state: ScoreState;
  awardedExtraLife: boolean;
} {
  let delta = 0;
  switch (event.kind) {
    case 'PelletEaten':
      delta = POINTS_PER_PELLET;
      break;
    case 'PowerPelletEaten':
      delta = POINTS_PER_POWER_PELLET;
      break;
    case 'FruitEaten':
      delta = event.score;
      break;
    case 'GhostEaten':
      delta = 200 * Math.pow(2, Math.max(0, event.chain - 1));
      break;
    default:
      delta = 0;
  }

  if (delta === 0) return { state, awardedExtraLife: false };

  const previous = state.score;
  const nextScore = previous + delta;
  let awardedExtraLife = false;
  let extraLifeAwarded = state.extraLifeAwarded;

  if (!extraLifeAwarded && previous < EXTRA_LIFE_SCORE && nextScore >= EXTRA_LIFE_SCORE) {
    awardedExtraLife = true;
    extraLifeAwarded = true;
  }

  return {
    state: { score: nextScore, extraLifeAwarded },
    awardedExtraLife,
  };
}
