import { describe, expect, it } from 'vitest';
import { sceneFor } from '@/answers/scenes';
import { layout } from '@/stage/registry';

const sizes = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

describe.each(sizes)('flow and organisation charts at $width', (size) => {
  it.each(['port-choice', 'port-yes'])('%s stays apart and right of the words', (id) => {
    const items = layout(sceneFor(id)!, size);
    for (const a of items) {
      // Room for a label about 140 px wide.
      expect(a.x - 70).toBeGreaterThan(size.width / 3);
      expect(a.x + 70).toBeLessThan(size.width);
      expect(a.y + 62).toBeLessThan(size.height);
      for (const b of items) {
        if (a !== b && a.y === b.y) expect(Math.abs(a.x - b.x)).toBeGreaterThan(140);
      }
    }
  });

  it('lights Colombian beans with their cost', () => {
    const scene = sceneFor('port-choice')!;
    const lit = layout(scene, size).find((i) => i.id === scene.lit[0])!;
    expect(lit.label).toBe('Use Colombian beans');
    expect(lit.caption).toMatch(/^\+£\d+k? per week$/);
  });

  it('climbs from the founder to the person who says yes', () => {
    const scene = sceneFor('port-yes')!;
    const items = layout(scene, size);
    const yes = items.find((i) => i.id === scene.lit[0])!;
    const path = scene.data.links.filter((l) => l.state === 'lit');
    expect(path.map((l) => l.to)).toEqual([yes.id]);
    expect(items.find((i) => i.id === path[0].from)!.y).toBeLessThan(yes.y);
  });
});
