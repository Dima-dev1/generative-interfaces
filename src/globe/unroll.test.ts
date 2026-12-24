import { describe, expect, it } from 'vitest';
import { chainLayout, type Size } from '@/diagrams/chain';
import { flatRoute, mix, project, RIDERS, SAMPLES, toPlane, type Route } from './unroll';

const route: Route = { from: [-23.96, -46.33], to: [51.45, -2.59], start: [10, 60] };
const sizes: Size[] = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

describe.each(sizes)('globe to chain at $width', (size) => {
  it('ends every sample exactly on its first flat position', () => {
    const flat = flatRoute(size);
    const last = mix(1, route, size);
    expect(last).toHaveLength(SAMPLES);
    expect(last).toStrictEqual(flat.map((pixel) => toPlane(pixel, size)));
    last.forEach((point, i) => {
      const [x, y] = project(point, size);
      expect(x).toBeCloseTo(flat[i]![0], 9);
      expect(y).toBeCloseTo(flat[i]![1], 9);
    });
  });

  it('puts each rider on its station', () => {
    const stations = chainLayout(size);
    const flat = flatRoute(size);
    for (const [id, i] of Object.entries(RIDERS))
      expect(flat[i]).toStrictEqual(stations[id as keyof typeof RIDERS]);
  });

  it('starts on the sphere and moves without jumps', () => {
    const radius = size.height * 0.36;
    for (const point of mix(0, route, size)) expect(Math.hypot(...point)).toBeCloseTo(radius, 6);
    let before = mix(0, route, size);
    for (let step = 1; step <= 200; step++) {
      const now = mix(step / 200, route, size);
      now.forEach((point, i) => {
        const moved = Math.hypot(...point.map((v, axis) => v - before[i]![axis]!));
        expect(moved).toBeLessThan(size.width / 20);
      });
      before = now;
    }
  });
});
