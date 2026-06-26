import { FIXED_FPS } from '../constants';
import type { Direction, GhostKind, Vec2 } from '../types';
import type { World } from './state';
import { dirVector } from './systems/movement';
import { isWalkableForPlayer, getTile } from './maze';

export const ATTRACT_INTRO_FRAMES_PER_GHOST = 2 * FIXED_FPS;
export const ATTRACT_DEMO_FRAMES = 25 * FIXED_FPS;

export const GHOST_INTRO_NAMES: Record<GhostKind, { name: string; nickname: string }> = {
  blinky: { name: 'BLAZE', nickname: 'SHADOW' },
  pinky: { name: 'ROSE', nickname: 'SPEEDY' },
  inky: { name: 'AQUA', nickname: 'BASHFUL' },
  clyde: { name: 'EMBER', nickname: 'POKEY' },
};

export const GHOST_INTRO_ORDER: readonly GhostKind[] = ['blinky', 'pinky', 'inky', 'clyde'];

const OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
  none: 'none',
};

/**
 * Manhattan-distance heuristic: at each tile center, choose the direction that minimizes
 * distance to the nearest remaining pellet. Skip reversal unless it's the only option.
 */
export function chooseAutoplayDirection(world: World): Direction {
  const p = world.player;
  const target = nearestPelletTile(world, p.tile);
  if (!target) return p.direction;

  const order: Direction[] = ['up', 'left', 'down', 'right'];
  const opposite = OPPOSITE[p.direction];
  let best: Direction = p.direction;
  let bestDist = Infinity;
  for (const d of order) {
    if (d === opposite) continue;
    const v = dirVector(d);
    const next = wrapPlayer(world, { x: p.tile.x + v.x, y: p.tile.y + v.y });
    if (!isWalkableForPlayer(getTile(world.maze, next.x, next.y))) continue;
    const dist = Math.abs(next.x - target.x) + Math.abs(next.y - target.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  if (bestDist === Infinity) {
    // Dead end: reverse.
    const v = dirVector(opposite);
    const next = wrapPlayer(world, { x: p.tile.x + v.x, y: p.tile.y + v.y });
    if (isWalkableForPlayer(getTile(world.maze, next.x, next.y))) return opposite;
  }
  return best;
}

function wrapPlayer(world: World, t: Vec2): Vec2 {
  let x = t.x;
  if (x < 0) x = world.maze.width - 1;
  else if (x >= world.maze.width) x = 0;
  return { x, y: t.y };
}

function nearestPelletTile(world: World, from: Vec2): Vec2 | null {
  let best: Vec2 | null = null;
  let bestDist = Infinity;
  for (let y = 0; y < world.maze.height; y += 1) {
    const row = world.maze.tiles[y];
    if (!row) continue;
    for (let x = 0; x < world.maze.width; x += 1) {
      const tile = row[x];
      if (!tile || tile.kind !== 'path') continue;
      if (!tile.hasPellet && !tile.hasPowerPellet) continue;
      const d = Math.abs(x - from.x) + Math.abs(y - from.y);
      if (d < bestDist) {
        bestDist = d;
        best = { x, y };
      }
    }
  }
  return best;
}
