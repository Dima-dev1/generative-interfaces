import { describe, expect, it } from 'vitest';
import { company } from '@/answers/facts';
import { sceneFor } from '@/answers/scenes';
import { layout } from '@/stage/registry';
import { fall, fallScene } from './domino';

const base = sceneFor('port-fall')!;
const sizes = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

describe('domino', () => {
  it('shows nothing running out at 0 days', () => {
    const scene = fallScene(base, company, 0);
    expect(scene.data.items.map((i) => i.caption)).toEqual(Array(7).fill('holds'));
    expect(scene.data.items.some((i) => i.state === 'problem')).toBe(false);
    expect(scene.lit).toEqual([]);
    expect(scene.sentence.slots).toEqual({});
  });

  it('follows the slider over all its values', () => {
    for (let days = 0; days <= 90; days++) {
      const { say, items, lit } = fall(company, days);
      const cafes = items.slice(2);
      const fell = cafes.filter((i) => i.state === 'problem');
      const order = fell.map((i) => Number(i.caption!.slice(4)));
      expect(order).toEqual([...order].sort((a, b) => a - b));
      expect(lit).toEqual(fell.length ? [cafes[0].id] : []);
      if (fell.length) expect(say.slice(1)).toEqual([order[0], cafes[0].label]);
    }
  });

  it('agrees with the prepared answer at 60 days', () => {
    expect(fallScene(base, company, 60).sentence).toEqual(base.sentence);
    expect(base.data.items.map((i) => i.id)).toEqual(fall(company, 60).items.map((i) => i.id));
  });

  it.each(sizes)('stands in a row right of the words at $width', (size) => {
    const items = layout(base, size);
    items.forEach((item, i) => {
      expect(item.x - item.tile! / 2).toBeGreaterThan(size.width / 3);
      expect(item.x + item.tile! / 2).toBeLessThan(size.width);
      if (i) expect(item.x - items[i - 1].x).toBeGreaterThan(item.tile!);
    });
  });
});
