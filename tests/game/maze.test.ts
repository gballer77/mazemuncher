import { describe, it, expect } from 'vitest';
import { cloneMaze, parseMaze, getTile, isWalkableForPlayer, MazeParseError } from '../../src/game/maze';
import { CLASSIC_TEMPLATE, createClassicMaze } from '../../src/game/levels/classic';

describe('maze parser', () => {
  it('rejects rows of inconsistent length', () => {
    expect(() =>
      parseMaze({
        id: 'bad',
        rows: ['###', '##'],
        meta: CLASSIC_TEMPLATE.meta,
      }),
    ).toThrow(MazeParseError);
  });

  it('rejects unknown characters', () => {
    expect(() =>
      parseMaze({
        id: 'bad',
        rows: ['##X##'],
        meta: CLASSIC_TEMPLATE.meta,
      }),
    ).toThrow(MazeParseError);
  });

  it('parses every character variant', () => {
    const maze = parseMaze({
      id: 'mini',
      rows: ['#. o', 'T- _', 'F  #'],
      meta: CLASSIC_TEMPLATE.meta,
    });
    expect(maze.tiles[0]?.[0]?.kind).toBe('wall');
    expect(maze.tiles[0]?.[1]?.kind).toBe('path');
    expect(maze.tiles[0]?.[2]?.kind).toBe('path');
    expect(maze.tiles[0]?.[3]?.kind).toBe('path');
    expect(maze.tiles[1]?.[0]?.kind).toBe('tunnel');
    expect(maze.tiles[1]?.[1]?.kind).toBe('pen-door');
    expect(maze.tiles[1]?.[3]?.kind).toBe('pen-interior');
    expect(maze.tiles[2]?.[0]?.kind).toBe('fruit-spawn');
    expect(maze.tiles[2]?.[3]?.kind).toBe('wall');
  });
});

describe('classic maze', () => {
  const maze = createClassicMaze();

  it('is 28 columns by 31 rows', () => {
    expect(maze.width).toBe(28);
    expect(maze.height).toBe(31);
  });

  it('contains exactly 240 pellets and 4 power pellets', () => {
    expect(maze.totalPellets).toBe(240);
    expect(maze.totalPowerPellets).toBe(4);
  });

  it('has tunnel tiles at the canonical left and right edges of row 14', () => {
    expect(maze.tiles[14]?.[0]?.kind).toBe('tunnel');
    expect(maze.tiles[14]?.[27]?.kind).toBe('tunnel');
  });

  it('has pen door tiles in row 12', () => {
    const row12 = maze.tiles[12];
    const doors = row12?.filter((t) => t.kind === 'pen-door') ?? [];
    expect(doors.length).toBeGreaterThan(0);
  });

  it('player start tile is walkable', () => {
    const tile = getTile(maze, maze.meta.playerStartTile.x, maze.meta.playerStartTile.y);
    expect(isWalkableForPlayer(tile)).toBe(true);
  });
});

describe('cloneMaze', () => {
  it('produces an independent copy of tile state', () => {
    const a = createClassicMaze();
    const b = cloneMaze(a);
    const tile = b.tiles[1]?.[1];
    if (tile?.kind !== 'path') throw new Error('expected path');
    tile.hasPellet = false;
    const aTile = a.tiles[1]?.[1];
    if (aTile?.kind !== 'path') throw new Error('expected path');
    expect(aTile.hasPellet).toBe(true);
  });
});
