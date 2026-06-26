export type Rng = {
  next: () => number;
  int: (maxExclusive: number) => number;
  pick: <T>(items: readonly T[]) => T;
  getSeed: () => number;
};

export function createRng(seed: number): Rng {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;

  const next = (): number => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 0x1_0000_0000;
  };

  const int = (maxExclusive: number): number => {
    if (maxExclusive <= 0) return 0;
    return Math.floor(next() * maxExclusive);
  };

  const pick = <T>(items: readonly T[]): T => {
    if (items.length === 0) throw new Error('rng.pick: empty array');
    const value = items[int(items.length)];
    if (value === undefined) throw new Error('rng.pick: undefined element');
    return value;
  };

  return {
    next,
    int,
    pick,
    getSeed: () => seed,
  };
}

export function seedFromTime(): number {
  const now = Date.now();
  const perf = typeof performance !== 'undefined' ? performance.now() : 0;
  return (now ^ Math.floor(perf * 1000)) >>> 0;
}
