/** An organisation chart from its links: a row per level, a manager above their people. Pure. */
import type { SceneItem, SceneLink } from '../contracts/scene.ts';
import type { Pixel, Size } from './chain.ts';

export function peopleLayout(
  items: SceneItem[],
  links: SceneLink[],
  { width, height }: Size,
): Pixel[] {
  const under = (id: string) => links.filter((l) => l.from === id).map((l) => l.to);
  const tops = items.filter((i) => !links.some((l) => l.to === i.id));
  const columns = new Map<string, number>();
  const depths = new Map<string, number>();
  let leaves = 0;
  const place = (id: string, depth: number): number => {
    const below = under(id).map((child) => place(child, depth + 1));
    const column = below.length ? (below[0] + below.at(-1)!) / 2 : leaves++;
    columns.set(id, column);
    depths.set(id, depth);
    return column;
  };
  for (const top of tops) place(top.id, 0);
  const left = width / 3 + 48;
  const step = (width - 48 - left) / leaves;
  return items.map((item) => [
    left + step * (columns.get(item.id)! + 0.5),
    height * (0.22 + 0.24 * depths.get(item.id)!),
  ]);
}
