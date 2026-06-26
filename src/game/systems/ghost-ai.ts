import type { Direction, GhostKind, Vec2 } from '../../types';
import type { Maze, MazeMeta } from '../maze';
import { getTile, isWalkableForGhost } from '../maze';
import { dirVector, wrapTunnel } from './movement';

export function blinkyTarget(playerTile: Vec2): Vec2 {
  return { x: playerTile.x, y: playerTile.y };
}

export function pinkyTarget(playerTile: Vec2, playerDir: Direction): Vec2 {
  const v = dirVector(playerDir);
  const target = { x: playerTile.x + v.x * 4, y: playerTile.y + v.y * 4 };
  if (playerDir === 'up') {
    // Faithful Pac-Man arcade overflow quirk
    target.x -= 4;
  }
  return target;
}

export function inkyTarget(
  playerTile: Vec2,
  playerDir: Direction,
  blinkyTile: Vec2,
): Vec2 {
  const v = dirVector(playerDir);
  let pivot = { x: playerTile.x + v.x * 2, y: playerTile.y + v.y * 2 };
  if (playerDir === 'up') {
    pivot = { x: pivot.x - 2, y: pivot.y };
  }
  return {
    x: pivot.x + (pivot.x - blinkyTile.x),
    y: pivot.y + (pivot.y - blinkyTile.y),
  };
}

export function clydeTarget(
  clydeTile: Vec2,
  playerTile: Vec2,
  scatterCorner: Vec2,
): Vec2 {
  const dx = clydeTile.x - playerTile.x;
  const dy = clydeTile.y - playerTile.y;
  const distSq = dx * dx + dy * dy;
  return distSq > 64 ? { x: playerTile.x, y: playerTile.y } : { ...scatterCorner };
}

export function computeChaseTarget(
  kind: GhostKind,
  ghostTile: Vec2,
  playerTile: Vec2,
  playerDir: Direction,
  blinkyTile: Vec2,
  meta: MazeMeta,
): Vec2 {
  switch (kind) {
    case 'blinky':
      return blinkyTarget(playerTile);
    case 'pinky':
      return pinkyTarget(playerTile, playerDir);
    case 'inky':
      return inkyTarget(playerTile, playerDir, blinkyTile);
    case 'clyde':
      return clydeTarget(ghostTile, playerTile, meta.scatterCorners.clyde);
  }
}

export function computeScatterTarget(kind: GhostKind, meta: MazeMeta): Vec2 {
  return { ...meta.scatterCorners[kind] };
}

const OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
  none: 'none',
};

const TIE_BREAKER_ORDER: readonly Direction[] = ['up', 'left', 'down', 'right'];

/**
 * Picks the direction at the entity's current tile that minimizes Euclidean
 * distance to the target. Cannot reverse (unless reversal is the only legal option,
 * e.g. dead end), and respects pen permissions.
 */
export function chooseGhostDirection(
  maze: Maze,
  tile: Vec2,
  currentDirection: Direction,
  target: Vec2,
  canEnterPen: boolean,
): Direction {
  const opposite = OPPOSITE[currentDirection];
  let best: Direction = currentDirection;
  let bestDistSq = Infinity;

  for (const d of TIE_BREAKER_ORDER) {
    if (d === opposite) continue;
    const v = dirVector(d);
    const candidate = { x: tile.x + v.x, y: tile.y + v.y };
    const wrapped = wrapTunnel(maze, candidate);
    const tileThere = getTile(maze, wrapped.x, wrapped.y);
    if (!isWalkableForGhost(tileThere, canEnterPen)) continue;
    const dx = wrapped.x - target.x;
    const dy = wrapped.y - target.y;
    const distSq = dx * dx + dy * dy;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      best = d;
    }
  }

  if (bestDistSq === Infinity) {
    // Dead end; allow reversal.
    const v = dirVector(opposite);
    const wrapped = wrapTunnel(maze, { x: tile.x + v.x, y: tile.y + v.y });
    if (isWalkableForGhost(getTile(maze, wrapped.x, wrapped.y), canEnterPen)) {
      return opposite;
    }
  }

  return best;
}

export function reverseDirection(d: Direction): Direction {
  return OPPOSITE[d];
}
