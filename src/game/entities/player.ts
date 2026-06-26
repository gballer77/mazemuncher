import { TILE } from '../../constants';
import type { Direction, Vec2 } from '../../types';

export type Player = {
  tile: Vec2;
  subPixel: Vec2;
  direction: Direction;
  queuedDirection: Direction;
  alive: boolean;
  deathAnimFrame: number;
  framesUntilNextMove: number;
  stepAccumulator: number;
};

export const TILE_CENTER: Vec2 = { x: TILE / 2, y: TILE / 2 };

export function createPlayer(startTile: Vec2, startDirection: Direction): Player {
  return {
    tile: { ...startTile },
    subPixel: { x: TILE_CENTER.x, y: TILE_CENTER.y },
    direction: startDirection,
    queuedDirection: 'none',
    alive: true,
    deathAnimFrame: 0,
    framesUntilNextMove: 0,
    stepAccumulator: 0,
  };
}

export function resetPlayer(
  player: Player,
  startTile: Vec2,
  startDirection: Direction,
): void {
  player.tile = { ...startTile };
  player.subPixel = { x: TILE_CENTER.x, y: TILE_CENTER.y };
  player.direction = startDirection;
  player.queuedDirection = 'none';
  player.alive = true;
  player.deathAnimFrame = 0;
  player.framesUntilNextMove = 0;
  player.stepAccumulator = 0;
}

export function isAtTileCenter(player: Player): boolean {
  return player.subPixel.x === TILE_CENTER.x && player.subPixel.y === TILE_CENTER.y;
}

export function playerPixelPos(player: Player): Vec2 {
  return {
    x: player.tile.x * TILE + player.subPixel.x,
    y: player.tile.y * TILE + player.subPixel.y,
  };
}
