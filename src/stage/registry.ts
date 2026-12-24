// Layouts are pure: (scene, size) → items with ids and positions.
import type { DiagramName, Scene, SceneItem } from '../contracts/scene.ts';
import type { ShapeName } from '../design/shapes.ts';

export interface Size {
  width: number;
  height: number;
}
export type Placed = SceneItem & { x: number; y: number; shape: ShapeName; named: boolean };
export type Layout = (scene: Scene, size: Size) => Placed[];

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

/** Radius and centre of the simple globe: it runs off the bottom edge. */
export const globeFrame = (size: Size) => {
  const box = area(size);
  const r = Math.min(box.width, size.height) * 0.55;
  return { r, cx: box.x + box.width / 2, cy: size.height - r * 0.75 };
};

const globe: Layout = (scene, size) => {
  const { r, cx, cy } = globeFrame(size);
  const rad = Math.PI / 180;
  // Turned to the lit place, so it is on the side that faces us.
  const turn = scene.data.items.find((item) => item.id === scene.lit[0])?.at?.[1] ?? -45;
  const [lat0, lon0] = [15 * rad, (turn + 20) * rad];
  return scene.data.items.map((item) => {
    const [lat, lon] = (item.at ?? [0, 0]).map((v) => v * rad);
    const dot = !scene.lit.includes(item.id);
    return {
      ...item,
      x: cx + r * Math.cos(lat) * Math.sin(lon - lon0),
      y:
        cy -
        r *
          (Math.cos(lat0) * Math.sin(lat) - Math.sin(lat0) * Math.cos(lat) * Math.cos(lon - lon0)),
      shape: dot ? 'dot' : shapeOf(item),
      named: !dot,
    };
  });
};

const LAYOUTS: Partial<Record<DiagramName, Layout>> = { globe };

/** Diagrams without a layout of their own use the grid. */
export const layout: Layout = (scene, size) => (LAYOUTS[scene.diagram] ?? grid)(scene, size);
