// One hand: every shape comes from the same seeded, slightly wobbling path, on a 48 px grid.
type Point = [number, number];

export function wobble(points: Point[], seed = 1, closed = false): string {
  let state = seed;
  const jitter = () => {
    state = (state * 16807) % 2147483647;
    return (state / 2147483647 - 0.5) * 2.4;
  };
  const all = closed ? [...points, points[0]] : points;
  const n = (v: number) => Math.round(v * 10) / 10;
  return all.slice(1).reduce((path, [x, y], i) => {
    const [px, py] = all[i];
    const mid = [n((px + x) / 2 + jitter()), n((py + y) / 2 + jitter())];
    return `${path} Q${mid[0]} ${mid[1]} ${n(x)} ${n(y)}`;
  }, `M${all[0][0]} ${all[0][1]}`);
}

const ring = (x: number, y: number, r: number, seed: number) =>
  wobble(
    Array.from({ length: 10 }, (_, i): Point => {
      const a = (i / 10) * Math.PI * 2;
      return [Math.round(x + r * Math.cos(a)), Math.round(y + r * Math.sin(a))];
    }),
    seed,
    true,
  );

const shape = (points: Point[], seed: number) => wobble(points, seed, true);

export const SHAPES = {
  sack: shape(
    [
      [14, 12],
      [20, 16],
      [28, 16],
      [34, 12],
      [40, 30],
      [36, 42],
      [12, 42],
      [8, 30],
    ],
    2,
  ),
  ship: `${shape(
    [
      [5, 28],
      [43, 28],
      [36, 40],
      [13, 40],
    ],
    3,
  )} ${wobble(
    [
      [24, 28],
      [24, 8],
      [36, 22],
      [24, 22],
    ],
    4,
  )}`,
  drum: `${ring(24, 22, 15, 5)} ${ring(24, 22, 5, 6)} ${wobble(
    [
      [14, 34],
      [10, 43],
    ],
    7,
  )} ${wobble(
    [
      [34, 34],
      [38, 43],
    ],
    8,
  )}`,
  cup: `${shape(
    [
      [11, 16],
      [35, 16],
      [31, 40],
      [15, 40],
    ],
    9,
  )} ${wobble(
    [
      [35, 20],
      [43, 24],
      [33, 31],
    ],
    10,
  )}`,
  cafe: `${shape(
    [
      [9, 22],
      [24, 9],
      [39, 22],
      [39, 41],
      [9, 41],
    ],
    11,
  )} ${wobble(
    [
      [20, 41],
      [21, 30],
      [28, 30],
      [29, 41],
    ],
    12,
  )}`,
  warehouse: `${shape(
    [
      [6, 20],
      [24, 10],
      [42, 20],
      [42, 41],
      [6, 41],
    ],
    13,
  )} ${wobble(
    [
      [14, 41],
      [14, 28],
      [34, 28],
      [34, 41],
    ],
    14,
  )}`,
  farm: `${wobble(
    [
      [5, 40],
      [16, 24],
      [25, 34],
      [33, 20],
      [43, 40],
      [5, 40],
    ],
    15,
  )} ${ring(14, 13, 4, 16)}`,
  person: `${ring(24, 15, 8, 17)} ${wobble(
    [
      [10, 42],
      [14, 29],
      [24, 26],
      [34, 29],
      [38, 42],
    ],
    18,
  )}`,
  dot: ring(24, 24, 9, 19),
} as const;

export type ShapeName = keyof typeof SHAPES;
