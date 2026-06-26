import { TILE } from '../../constants';
import type { Direction, Vec2 } from '../../types';
import { getTile, isWalkableForPlayer } from '../maze';
import type { Maze } from '../maze';

export function dirVector(d: Direction): Vec2 {
  switch (d) {
    case 'up':
      return { x: 0, y: -1 };
    case 'down':
      return { x: 0, y: 1 };
    case 'left':
      return { x: -1, y: 0 };
    case 'right':
      return { x: 1, y: 0 };
    case 'none':
      return { x: 0, y: 0 };
  }
}

export function isOppositeDirection(a: Direction, b: Direction): boolean {
  return (
    (a === 'up' && b === 'down') ||
    (a === 'down' && b === 'up') ||
    (a === 'left' && b === 'right') ||
    (a === 'right' && b === 'left')
  );
}

export function canStepInto(maze: Maze, tile: Vec2, direction: Direction): boolean {
  if (direction === 'none') return false;
  const v = dirVector(direction);
  const next = { x: tile.x + v.x, y: tile.y + v.y };
  const wrapped = wrapTunnel(maze, next);
  return isWalkableForPlayer(getTile(maze, wrapped.x, wrapped.y));
}

export function wrapTunnel(maze: Maze, tile: Vec2): Vec2 {
  let x = tile.x;
  if (x < 0) x = maze.width - 1;
  else if (x >= maze.width) x = 0;
  return { x, y: tile.y };
}

export type MovableEntity = {
  tile: Vec2;
  subPixel: Vec2;
  direction: Direction;
};

export type AdvanceResult = {
  movedToNewTile: boolean;
  passedThroughCenter: boolean;
};

export function advanceOnePixel(
  entity: MovableEntity,
  maze: Maze,
  enforceWalls: boolean,
): AdvanceResult {
  if (entity.direction === 'none') {
    return { movedToNewTile: false, passedThroughCenter: false };
  }

  const v = dirVector(entity.direction);
  const centerBefore =
    entity.subPixel.x === Math.floor(TILE / 2) && entity.subPixel.y === Math.floor(TILE / 2);

  if (enforceWalls && atTileBoundaryFor(entity, entity.direction)) {
    if (!canStepInto(maze, entity.tile, entity.direction)) {
      return { movedToNewTile: false, passedThroughCenter: false };
    }
  }

  let sx = entity.subPixel.x + v.x;
  let sy = entity.subPixel.y + v.y;
  let tx = entity.tile.x;
  let ty = entity.tile.y;
  let movedToNewTile = false;

  if (sx >= TILE) {
    tx += 1;
    sx -= TILE;
    movedToNewTile = true;
  } else if (sx < 0) {
    tx -= 1;
    sx += TILE;
    movedToNewTile = true;
  }
  if (sy >= TILE) {
    ty += 1;
    sy -= TILE;
    movedToNewTile = true;
  } else if (sy < 0) {
    ty -= 1;
    sy += TILE;
    movedToNewTile = true;
  }

  if (tx < 0) tx = maze.width - 1;
  else if (tx >= maze.width) tx = 0;

  entity.tile = { x: tx, y: ty };
  entity.subPixel = { x: sx, y: sy };

  const centerAfter =
    entity.subPixel.x === Math.floor(TILE / 2) && entity.subPixel.y === Math.floor(TILE / 2);

  return {
    movedToNewTile,
    passedThroughCenter: centerAfter && !centerBefore,
  };
}

export function atTileBoundaryFor(entity: MovableEntity, direction: Direction): boolean {
  switch (direction) {
    case 'right':
      return entity.subPixel.x === TILE - 1;
    case 'left':
      return entity.subPixel.x === 0;
    case 'down':
      return entity.subPixel.y === TILE - 1;
    case 'up':
      return entity.subPixel.y === 0;
    case 'none':
      return false;
  }
}

export type SteppedEntity = MovableEntity & { stepAccumulator: number };

export type StepResult = {
  pixelsMoved: number;
  movedToNewTile: boolean;
  passedThroughCenter: boolean;
};

export function applyTickMovement(
  entity: SteppedEntity,
  maze: Maze,
  speed: number,
  enforceWalls: boolean,
): StepResult {
  if (speed <= 0) {
    entity.stepAccumulator = 0;
    return { pixelsMoved: 0, movedToNewTile: false, passedThroughCenter: false };
  }
  entity.stepAccumulator += speed;
  let pixelsMoved = 0;
  let movedToNewTile = false;
  let passedThroughCenter = false;
  while (entity.stepAccumulator >= 1) {
    entity.stepAccumulator -= 1;
    const result = advanceOnePixel(entity, maze, enforceWalls);
    pixelsMoved += 1;
    if (result.movedToNewTile) movedToNewTile = true;
    if (result.passedThroughCenter) passedThroughCenter = true;
  }
  return { pixelsMoved, movedToNewTile, passedThroughCenter };
}
