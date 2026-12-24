/** Small seeded PRNG (mulberry32): the same seed always gives the same data. */
export function createRandom(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const between = (low: number, high: number) => low + next() * (high - low);
  const int = (low: number, high: number) => Math.floor(between(low, high + 1));
  const pick = <T>(items: readonly T[]) => items[Math.floor(next() * items.length)];
  const weighted = <T>(items: readonly T[], weights: readonly number[]) => {
    let left = next() * weights.reduce((a, b) => a + b, 0);
    const index = weights.findIndex((weight) => (left -= weight) < 0);
    return items[index < 0 ? items.length - 1 : index];
  };
  return { next, between, int, pick, weighted };
}

export type Random = ReturnType<typeof createRandom>;
