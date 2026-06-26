import type { Vec2 } from '../types';

export type GameEvent =
  | { kind: 'PelletEaten'; tile: Vec2 }
  | { kind: 'PowerPelletEaten'; tile: Vec2 }
  | { kind: 'FruitEaten'; tile: Vec2; score: number }
  | { kind: 'GhostEaten'; chain: number }
  | { kind: 'PlayerCaught' }
  | { kind: 'LevelCleared' }
  | { kind: 'ExtraLifeAwarded' }
  | { kind: 'GameOver' }
  | { kind: 'GameStarted' }
  | { kind: 'TileCrossed'; tile: Vec2 }
  | { kind: 'ModeChanged'; mode: 'scatter' | 'chase' | 'frightened' };

export function makeEventBuffer(): GameEvent[] {
  return [];
}
