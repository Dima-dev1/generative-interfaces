// Layouts are pure: (scene, size) → items with ids and positions.
import { chainLayout, STATIONS } from '../diagrams/chain.ts';
import { dominoLayout } from '../diagrams/domino.ts';
import { flowLayout } from '../diagrams/flow.ts';
import { peopleLayout } from '../diagrams/people.ts';
import type { DiagramName, Scene, SceneItem } from '../contracts/scene.ts';
import type { ShapeName } from '../design/shapes.ts';
import { centreOf, closedPort, spot } from '../globe/view.ts';

export interface Size {
  width: number;
  height: number;
}
export type Placed = SceneItem & {
  x: number;
  y: number;
  shape: ShapeName;
  named: boolean;
  /** Width of the standing tile behind the shape, and how far it leans, in degrees. */
  tile?: number;
  lean?: number;
};
export type Layout = (scene: Scene, size: Size, turn?: number) => Placed[];

const shapeOf = ({ id }: SceneItem): ShapeName => {
  const kinds: [RegExp, ShapeName][] = [
    [/^farm:/, 'farm'],
    [/^(port|ship):/, 'ship'],
    [/^roastery/, 'drum'],
    [/^warehouse/, 'warehouse'],
    [/^cafe:/, 'cafe'],
    [/^person:/, 'person'],
    [/^(cup|product):/, 'cup'],
  ];
  return kinds.find(([pattern]) => pattern.test(id))?.[1] ?? 'sack';
};

/** The words take the left third; the picture owns the rest. */
export const area = ({ width, height }: Size) => ({
  x: width / 3 + 64,
  y: 104,
  width: (width * 2) / 3 - 128,
  height: height - 208,
});

/** A calm grid that winds left to right, then right to left. */
const grid: Layout = (scene, size) => {
  const box = area(size);
  const { items } = scene.data;
  const columns = Math.min(items.length, items.length > 12 ? 6 : 4);
  const rows = Math.ceil(items.length / columns);
  return items.map((item, i) => {
    const row = Math.floor(i / columns);
    const column = row % 2 ? columns - 1 - (i % columns) : i % columns;
    return {
      ...item,
      x: box.x + ((column + 0.5) * box.width) / columns,
      y: box.y + ((row + 0.5) * box.height) / rows,
      shape: shapeOf(item),
      named: true,
    };
  });
};

/** Radius and centre of the globe: it runs off the bottom edge, closer on a closed port. */
export const globeFrame = (size: Size, scene: Scene) => {
  const box = area(size);
  const r = Math.min(box.width, size.height) * (closedPort(scene) ? 0.75 : 0.55);
  return { r, cx: box.x + box.width / 2, cy: size.height - r * 0.75 };
};

const globe = (scene: Scene, size: Size, turn = 0): Placed[] => {
  const frame = globeFrame(size, scene);
  const centre = centreOf(scene, turn);
  return scene.data.items.flatMap((item) => {
    const point = spot(item.at ?? [0, 0], centre, frame);
    if (!point) return [];
    const [x, y] = point;
    const dot = !scene.lit.includes(item.id);
    return [{ ...item, x, y, shape: dot ? 'dot' : shapeOf(item), named: !dot }];
  });
};

/** Farm to café: the items come in the order of the stations. */
const chain: Layout = (scene, size) => {
  const stations = chainLayout(size);
  return scene.data.items.map((item, i) => {
    const [x, y] = stations[STATIONS[i]];
    const shape = item.id.startsWith('port:') ? 'sack' : shapeOf(item);
    return { ...item, x, y, shape, named: true };
  });
};

/** Beans, warehouse, then the cafés as they fall. */
const domino: Layout = (scene, size) => {
  const tiles = dominoLayout(scene.data.items, size);
  return scene.data.items.map((item, i) => {
    const { at, tile, lean } = tiles[i];
    const shape = item.id === 'roastery' ? 'sack' : shapeOf(item);
    return { ...item, x: at[0], y: at[1], shape, named: true, tile, lean };
  });
};

const CHOICES: Record<string, ShapeName> = { stop: 'ship', wait: 'cafe', fewer: 'cup' };

const flow: Layout = (scene, size) => {
  const at = flowLayout(scene.data.items, size);
  return scene.data.items.map((item, i) => {
    const shape = CHOICES[item.id] ?? shapeOf(item);
    return { ...item, x: at[i][0], y: at[i][1], shape, named: true };
  });
};

const people: Layout = (scene, size) => {
  const at = peopleLayout(scene.data.items, scene.data.links, size);
  return scene.data.items.map((item, i) => ({
    ...item,
    x: at[i][0],
    y: at[i][1],
    shape: shapeOf(item),
    named: true,
  }));
};

const LAYOUTS: Partial<Record<DiagramName, Layout>> = { globe, chain, domino, flow, people };

/** Diagrams without a layout of their own use the grid. */
export const layout = (scene: Scene, size: Size, turn?: number) =>
  (LAYOUTS[scene.diagram] ?? grid)(scene, size, turn);
