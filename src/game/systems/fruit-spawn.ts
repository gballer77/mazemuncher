import { FRUIT_FIRST_THRESHOLD, FRUIT_SECOND_THRESHOLD, FRUIT_TTL_FRAMES } from '../../constants';
import type { Fruit } from '../entities/fruit';
import { createFruit } from '../entities/fruit';
import { getFruitForLevel } from '../tables/fruits';
import type { MazeMeta } from '../maze';

export type FruitSpawnState = {
  firstSpawned: boolean;
  secondSpawned: boolean;
};

export function createFruitSpawnState(): FruitSpawnState {
  return { firstSpawned: false, secondSpawned: false };
}

export type FruitSpawnResult = {
  spawnedFruit: Fruit | null;
};

export function tickFruitSpawn(
  state: FruitSpawnState,
  level: number,
  pelletsEaten: number,
  meta: MazeMeta,
  currentFruit: Fruit | null,
): FruitSpawnResult {
  if (currentFruit) return { spawnedFruit: null };
  if (!state.firstSpawned && pelletsEaten >= FRUIT_FIRST_THRESHOLD) {
    state.firstSpawned = true;
    const { kind, score } = getFruitForLevel(level);
    return {
      spawnedFruit: createFruit(kind, meta.fruitSpawnTile, score, FRUIT_TTL_FRAMES),
    };
  }
  if (!state.secondSpawned && pelletsEaten >= FRUIT_SECOND_THRESHOLD) {
    state.secondSpawned = true;
    const { kind, score } = getFruitForLevel(level);
    return {
      spawnedFruit: createFruit(kind, meta.fruitSpawnTile, score, FRUIT_TTL_FRAMES),
    };
  }
  return { spawnedFruit: null };
}

export function tickFruitTtl(fruit: Fruit | null): Fruit | null {
  if (!fruit) return null;
  const next = fruit.ttlFrames - 1;
  if (next <= 0) return null;
  return { ...fruit, ttlFrames: next };
}
