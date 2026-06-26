import { describe, it, expect } from 'vitest';
import { MAZE_REGISTRY, findMazeDef } from '../../src/game/levels';

describe('maze registry', () => {
  it('contains at least three layouts', () => {
    expect(MAZE_REGISTRY.length).toBeGreaterThanOrEqual(3);
  });

  it('every maze parses cleanly with a pen, tunnels, and at least one power pellet', () => {
    for (const def of MAZE_REGISTRY) {
      const maze = def.factory();
      expect(maze.width).toBeGreaterThan(0);
      expect(maze.height).toBeGreaterThan(0);
      expect(maze.totalPowerPellets).toBeGreaterThanOrEqual(1);
      expect(maze.meta.tunnelLeft).toBeDefined();
      expect(maze.meta.tunnelRight).toBeDefined();
      expect(maze.meta.penInteriorTile).toBeDefined();
    }
  });

  it('findMazeDef falls back to the first registered maze when the id is unknown', () => {
    expect(findMazeDef('nonexistent').id).toBe(MAZE_REGISTRY[0]!.id);
  });

  it('findMazeDef returns the requested maze when present', () => {
    expect(findMazeDef('mirror').id).toBe('mirror');
    expect(findMazeDef('tight').id).toBe('tight');
  });
});
