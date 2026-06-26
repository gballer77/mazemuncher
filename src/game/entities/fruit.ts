import type { FruitKind, Vec2 } from '../../types';

export type Fruit = {
  kind: FruitKind;
  tile: Vec2;
  ttlFrames: number;
  score: number;
};

export function createFruit(kind: FruitKind, tile: Vec2, score: number, ttl: number): Fruit {
  return { kind, tile: { ...tile }, ttlFrames: ttl, score };
}
