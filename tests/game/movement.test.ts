import { describe, it, expect } from 'vitest';
import {
  advanceOnePixel,
  canStepInto,
  dirVector,
  isOppositeDirection,
  wrapTunnel,
} from '../../src/game/systems/movement';
import { createClassicMaze } from '../../src/game/levels/classic';
import { TILE } from '../../src/constants';

describe('direction helpers', () => {
  it('dirVector returns unit vectors for cardinal directions', () => {
    expect(dirVector('up')).toEqual({ x: 0, y: -1 });
    expect(dirVector('down')).toEqual({ x: 0, y: 1 });
    expect(dirVector('left')).toEqual({ x: -1, y: 0 });
    expect(dirVector('right')).toEqual({ x: 1, y: 0 });
    expect(dirVector('none')).toEqual({ x: 0, y: 0 });
  });

  it('isOppositeDirection recognizes reversals only', () => {
    expect(isOppositeDirection('up', 'down')).toBe(true);
    expect(isOppositeDirection('left', 'right')).toBe(true);
    expect(isOppositeDirection('left', 'up')).toBe(false);
    expect(isOppositeDirection('none', 'left')).toBe(false);
  });
});

describe('canStepInto', () => {
  const maze = createClassicMaze();

  it('returns true when the next tile is walkable', () => {
    // From player start (13, 23), left into (12, 23) which is a path tile.
    expect(canStepInto(maze, { x: 13, y: 23 }, 'left')).toBe(true);
  });

  it('returns false when the next tile is a wall', () => {
    // From (13, 23) upward into (13, 22) which is a wall.
    expect(canStepInto(maze, { x: 13, y: 23 }, 'up')).toBe(false);
  });

  it('returns false for direction "none"', () => {
    expect(canStepInto(maze, { x: 13, y: 23 }, 'none')).toBe(false);
  });
});

describe('wrapTunnel', () => {
  const maze = createClassicMaze();

  it('wraps negative x to the right edge', () => {
    expect(wrapTunnel(maze, { x: -1, y: 14 })).toEqual({ x: maze.width - 1, y: 14 });
  });

  it('wraps width to zero', () => {
    expect(wrapTunnel(maze, { x: maze.width, y: 14 })).toEqual({ x: 0, y: 14 });
  });

  it('leaves in-range coordinates alone', () => {
    expect(wrapTunnel(maze, { x: 5, y: 14 })).toEqual({ x: 5, y: 14 });
  });
});

describe('advanceOnePixel', () => {
  const maze = createClassicMaze();

  it('advances within the same tile when there is room', () => {
    const entity = { tile: { x: 13, y: 23 }, subPixel: { x: 4, y: 4 }, direction: 'left' as const };
    const result = advanceOnePixel(entity, maze, true);
    expect(entity.subPixel).toEqual({ x: 3, y: 4 });
    expect(result.movedToNewTile).toBe(false);
  });

  it('crosses tile boundaries and updates the tile coordinate', () => {
    const entity = { tile: { x: 13, y: 23 }, subPixel: { x: 0, y: 4 }, direction: 'left' as const };
    const result = advanceOnePixel(entity, maze, true);
    expect(entity.tile).toEqual({ x: 12, y: 23 });
    expect(entity.subPixel).toEqual({ x: TILE - 1, y: 4 });
    expect(result.movedToNewTile).toBe(true);
  });

  it('halts at a wall when wall enforcement is enabled', () => {
    // From (2, 5) facing up, the tile above is (2, 4) which is a wall.
    const entity = { tile: { x: 2, y: 5 }, subPixel: { x: 4, y: 0 }, direction: 'up' as const };
    advanceOnePixel(entity, maze, true);
    expect(entity.tile).toEqual({ x: 2, y: 5 });
    expect(entity.subPixel).toEqual({ x: 4, y: 0 });
  });
});
