import type { Ghost } from '../entities/ghost';
import type { Player } from '../entities/player';

export type CollisionResult =
  | { kind: 'none' }
  | { kind: 'caught'; ghost: Ghost }
  | { kind: 'eaten'; ghost: Ghost };

/**
 * Pac-Man-style same-tile collision. Two entities collide when they share a tile.
 */
export function detectCollision(player: Player, ghosts: readonly Ghost[]): CollisionResult {
  if (!player.alive) return { kind: 'none' };
  for (const ghost of ghosts) {
    if (ghost.tile.x !== player.tile.x || ghost.tile.y !== player.tile.y) continue;
    if (ghost.mode.kind === 'eyes' || ghost.mode.kind === 'returningToPen') continue;
    if (ghost.mode.kind === 'inPen') continue;
    if (ghost.mode.kind === 'frightened') return { kind: 'eaten', ghost };
    return { kind: 'caught', ghost };
  }
  return { kind: 'none' };
}
