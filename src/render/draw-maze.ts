import { HUD_TOP_ROWS, TILE } from '../constants';
import { PALETTE } from '../tokens/palette';
import type { Maze } from '../game/maze';

export const MAZE_Y_OFFSET_PX = HUD_TOP_ROWS * TILE;

let cachedCanvas: HTMLCanvasElement | OffscreenCanvas | null = null;
let cachedMazeId: string | null = null;

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;

function makeOffscreen(width: number, height: number): AnyCanvas {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(width, height);
  }
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

function getOffscreenCtx(canvas: AnyCanvas): CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('draw-maze: 2D context unavailable on offscreen canvas');
  return ctx;
}

export function invalidateMazeCache(): void {
  cachedCanvas = null;
  cachedMazeId = null;
}

function buildMazeBackground(maze: Maze): AnyCanvas {
  const widthPx = maze.width * TILE;
  const heightPx = maze.height * TILE;
  const off = makeOffscreen(widthPx, heightPx);
  const ctx = getOffscreenCtx(off);

  ctx.fillStyle = PALETTE.void;
  ctx.fillRect(0, 0, widthPx, heightPx);

  ctx.fillStyle = PALETTE.blue;
  for (let y = 0; y < maze.height; y += 1) {
    const row = maze.tiles[y];
    if (!row) continue;
    for (let x = 0; x < maze.width; x += 1) {
      const tile = row[x];
      if (!tile) continue;
      if (tile.kind === 'wall') {
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      } else if (tile.kind === 'pen-door') {
        ctx.fillStyle = PALETTE.bone;
        ctx.fillRect(x * TILE, y * TILE + 3, TILE, 2);
        ctx.fillStyle = PALETTE.blue;
      }
    }
  }

  return off;
}

export function drawMazeBackground(ctx: CanvasRenderingContext2D, maze: Maze): void {
  if (cachedCanvas === null || cachedMazeId !== maze.id) {
    cachedCanvas = buildMazeBackground(maze);
    cachedMazeId = maze.id;
  }
  ctx.drawImage(cachedCanvas as CanvasImageSource, 0, MAZE_Y_OFFSET_PX);
}

export function drawPellets(ctx: CanvasRenderingContext2D, maze: Maze, frame: number): void {
  const flash = Math.floor(frame / 10) % 2 === 0;
  for (let y = 0; y < maze.height; y += 1) {
    const row = maze.tiles[y];
    if (!row) continue;
    for (let x = 0; x < maze.width; x += 1) {
      const tile = row[x];
      if (!tile || tile.kind !== 'path') continue;
      const px = x * TILE;
      const py = y * TILE + MAZE_Y_OFFSET_PX;
      if (tile.hasPellet) {
        ctx.fillStyle = PALETTE.bone;
        ctx.fillRect(px + 3, py + 3, 2, 2);
      }
      if (tile.hasPowerPellet && flash) {
        ctx.fillStyle = PALETTE.bone;
        ctx.fillRect(px + 2, py + 2, 4, 4);
      }
    }
  }
}
