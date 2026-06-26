import type { Direction, GhostKind, Tile, Vec2 } from '../types';

export type MazeMeta = {
  scatterCorners: Record<GhostKind, Vec2>;
  ghostHomeTiles: Record<GhostKind, Vec2>;
  penInteriorTile: Vec2;
  penDoorTile: Vec2;
  tunnelLeft: Vec2;
  tunnelRight: Vec2;
  fruitSpawnTile: Vec2;
  playerStartTile: Vec2;
  playerStartDirection: Direction;
};

export type Maze = {
  id: string;
  tiles: Tile[][];
  width: number;
  height: number;
  pelletPositions: readonly Vec2[];
  powerPelletPositions: readonly Vec2[];
  totalPellets: number;
  totalPowerPellets: number;
  meta: MazeMeta;
};

export type MazeTemplate = {
  id: string;
  rows: readonly string[];
  meta: MazeMeta;
};

export class MazeParseError extends Error {}

function tileFromChar(ch: string): Tile {
  switch (ch) {
    case '#':
      return { kind: 'wall' };
    case '.':
      return { kind: 'path', hasPellet: true, hasPowerPellet: false };
    case 'o':
      return { kind: 'path', hasPellet: false, hasPowerPellet: true };
    case ' ':
      return { kind: 'path', hasPellet: false, hasPowerPellet: false };
    case 'T':
      return { kind: 'tunnel' };
    case '-':
      return { kind: 'pen-door' };
    case '_':
      return { kind: 'pen-interior' };
    case 'F':
      return { kind: 'fruit-spawn' };
    default:
      throw new MazeParseError(`Unknown maze tile character: '${ch}'`);
  }
}

export function parseMaze(template: MazeTemplate): Maze {
  const rows = template.rows;
  if (rows.length === 0) throw new MazeParseError('Maze template has no rows');

  const width = rows[0]?.length ?? 0;
  for (let y = 0; y < rows.length; y += 1) {
    const row = rows[y];
    if (row === undefined || row.length !== width) {
      throw new MazeParseError(
        `Row ${y} has length ${row?.length ?? 0}, expected ${width}`,
      );
    }
  }

  const tiles: Tile[][] = [];
  const pelletPositions: Vec2[] = [];
  const powerPelletPositions: Vec2[] = [];

  for (let y = 0; y < rows.length; y += 1) {
    const row = rows[y];
    if (row === undefined) continue;
    const out: Tile[] = [];
    for (let x = 0; x < width; x += 1) {
      const ch = row[x];
      if (ch === undefined) {
        out.push({ kind: 'out-of-bounds' });
        continue;
      }
      const tile = tileFromChar(ch);
      out.push(tile);
      if (tile.kind === 'path') {
        if (tile.hasPellet) pelletPositions.push({ x, y });
        if (tile.hasPowerPellet) powerPelletPositions.push({ x, y });
      }
    }
    tiles.push(out);
  }

  return {
    id: template.id,
    tiles,
    width,
    height: rows.length,
    pelletPositions,
    powerPelletPositions,
    totalPellets: pelletPositions.length,
    totalPowerPellets: powerPelletPositions.length,
    meta: template.meta,
  };
}

export function cloneMaze(maze: Maze): Maze {
  const tiles = maze.tiles.map((row) =>
    row.map((tile): Tile => {
      if (tile.kind === 'path') {
        return {
          kind: 'path',
          hasPellet: tile.hasPellet,
          hasPowerPellet: tile.hasPowerPellet,
        };
      }
      return { ...tile };
    }),
  );
  return {
    ...maze,
    tiles,
    pelletPositions: [...maze.pelletPositions],
    powerPelletPositions: [...maze.powerPelletPositions],
  };
}

export function getTile(maze: Maze, x: number, y: number): Tile {
  if (y < 0 || y >= maze.height) return { kind: 'out-of-bounds' };
  const row = maze.tiles[y];
  if (!row || x < 0 || x >= maze.width) return { kind: 'out-of-bounds' };
  return row[x] ?? { kind: 'out-of-bounds' };
}

export function isWalkableForPlayer(tile: Tile): boolean {
  switch (tile.kind) {
    case 'path':
    case 'tunnel':
    case 'fruit-spawn':
      return true;
    case 'wall':
    case 'pen-door':
    case 'pen-interior':
    case 'out-of-bounds':
      return false;
  }
}

export function isWalkableForGhost(tile: Tile, canEnterPen: boolean): boolean {
  switch (tile.kind) {
    case 'path':
    case 'tunnel':
    case 'fruit-spawn':
      return true;
    case 'pen-door':
    case 'pen-interior':
      return canEnterPen;
    case 'wall':
    case 'out-of-bounds':
      return false;
  }
}

export function isTunnelTile(tile: Tile): boolean {
  return tile.kind === 'tunnel';
}
