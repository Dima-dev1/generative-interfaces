import { describe, expect, it } from 'vitest';
import { sceneFor } from '@/answers/scenes';
import { globeFrame, layout } from '@/stage/registry';
import { chainLayout, STATIONS } from './chain';
import { FORGOTTEN, remember, routeAt, shown } from './chain-travel';

const sizes = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];
const globe = sceneFor('from')!;
const chain = sceneFor('port-gap')!;

describe.each(sizes)('chain at $width', (size) => {
  it('puts six stations in one row right of the words', () => {
    const items = layout(chain, size);
    expect(items.map(({ x, y }) => [x, y])).toEqual(STATIONS.map((id) => chainLayout(size)[id]));
    expect(items[0]!.x).toBeGreaterThan(size.width / 3);
    expect(items[5]!.x).toBeLessThan(size.width);
  });

  it('runs the route from the drawn globe to the stations', () => {
    const frame = globeFrame(size, globe);
    const start = routeAt(0, globe, frame, size);
    expect(Math.hypot(start[0]![0] - frame.cx, start[0]![1] - frame.cy)).toBeLessThanOrEqual(
      frame.r,
    );
    const end = routeAt(1, globe, frame, size);
    expect(end[0]![0]).toBeCloseTo(chainLayout(size).farm[0], 6);
    expect(end.at(-1)![0]).toBeCloseTo(chainLayout(size).roastery[0], 6);
  });
});

describe('what the stage keeps', () => {
  it('travels only between globe and chain, both ways', () => {
    const there = remember(remember(FORGOTTEN, globe), chain);
    expect(there).toMatchObject({ travels: true, globe, chain });
    expect(remember(there, globe)).toMatchObject({ travels: true, chain });
    expect(remember(there, sceneFor('roast')!).travels).toBe(false);
    expect(remember(there, chain)).toBe(there);
  });

  it('shows the globe at the start and the whole chain at the end', () => {
    expect(shown(0)).toEqual({ globe: 1, riders: 0, rest: 0, drawn: 0 });
    expect(shown(1)).toEqual({ globe: 0, riders: 1, rest: 1, drawn: 1 });
  });
});
