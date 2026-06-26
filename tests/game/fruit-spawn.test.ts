import { describe, it, expect } from 'vitest';
import {
  FRUIT_FIRST_THRESHOLD,
  FRUIT_SECOND_THRESHOLD,
  FRUIT_TTL_FRAMES,
} from '../../src/constants';
import { createClassicMaze } from '../../src/game/levels/classic';
import {
  createFruitSpawnState,
  tickFruitSpawn,
  tickFruitTtl,
} from '../../src/game/systems/fruit-spawn';

describe('fruit spawn', () => {
  const meta = createClassicMaze().meta;

  it('spawns the first fruit at the 70th pellet', () => {
    const state = createFruitSpawnState();
    const before = tickFruitSpawn(state, 1, FRUIT_FIRST_THRESHOLD - 1, meta, null);
    expect(before.spawnedFruit).toBeNull();
    const after = tickFruitSpawn(state, 1, FRUIT_FIRST_THRESHOLD, meta, null);
    expect(after.spawnedFruit?.kind).toBe('cherry');
  });

  it('spawns the second fruit at the 170th pellet', () => {
    const state = createFruitSpawnState();
    tickFruitSpawn(state, 1, FRUIT_FIRST_THRESHOLD, meta, null);
    const before = tickFruitSpawn(state, 1, FRUIT_SECOND_THRESHOLD - 1, meta, null);
    expect(before.spawnedFruit).toBeNull();
    const after = tickFruitSpawn(state, 1, FRUIT_SECOND_THRESHOLD, meta, null);
    expect(after.spawnedFruit?.kind).toBe('cherry');
  });

  it('decrements TTL and removes after expiration', () => {
    const fruit = { kind: 'cherry' as const, tile: { x: 0, y: 0 }, ttlFrames: 2, score: 100 };
    let next = tickFruitTtl(fruit);
    expect(next?.ttlFrames).toBe(1);
    next = tickFruitTtl(next);
    expect(next).toBeNull();
  });

  it('FRUIT_TTL_FRAMES is the documented 10 seconds at 60 FPS', () => {
    expect(FRUIT_TTL_FRAMES).toBe(600);
  });
});
