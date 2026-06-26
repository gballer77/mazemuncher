import type { FruitKind } from '../../types';

export type FruitForLevel = {
  kind: FruitKind;
  score: number;
};

export function getFruitForLevel(level: number): FruitForLevel {
  if (level <= 1) return { kind: 'cherry', score: 100 };
  if (level === 2) return { kind: 'strawberry', score: 300 };
  if (level === 3 || level === 4) return { kind: 'orange', score: 500 };
  if (level === 5 || level === 6) return { kind: 'apple', score: 700 };
  if (level === 7 || level === 8) return { kind: 'melon', score: 1000 };
  if (level === 9 || level === 10) return { kind: 'galaxian', score: 2000 };
  if (level === 11 || level === 12) return { kind: 'bell', score: 3000 };
  return { kind: 'key', score: 5000 };
}
