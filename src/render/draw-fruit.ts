import { TILE } from '../constants';
import { PALETTE } from '../tokens/palette';
import type { Fruit } from '../game/entities/fruit';
import { MAZE_Y_OFFSET_PX } from './draw-maze';
import type { FruitKind } from '../types';

const FRUIT_COLOR: Record<FruitKind, string> = {
  cherry: PALETTE.red,
  strawberry: PALETTE.magenta,
  orange: PALETTE.orange,
  apple: PALETTE.red,
  melon: PALETTE.green,
  galaxian: PALETTE.cyan,
  bell: PALETTE.yellow,
  key: PALETTE.bone,
};

export function drawFruit(ctx: CanvasRenderingContext2D, fruit: Fruit): void {
  const px = fruit.tile.x * TILE;
  const py = fruit.tile.y * TILE + MAZE_Y_OFFSET_PX;
  ctx.fillStyle = FRUIT_COLOR[fruit.kind];
  ctx.fillRect(px + 2, py + 2, 4, 5);
  ctx.fillStyle = PALETTE.green;
  ctx.fillRect(px + 4, py + 1, 1, 2);
}

export function drawFruitIcon(
  ctx: CanvasRenderingContext2D,
  kind: FruitKind,
  cx: number,
  cy: number,
): void {
  ctx.fillStyle = FRUIT_COLOR[kind];
  ctx.fillRect(cx - 2, cy - 2, 4, 4);
}
