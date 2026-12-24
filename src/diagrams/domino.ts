/** The fall after Santos closes: what each tile says, and where it stands. Pure. */
import type { Company } from '../contracts/data.ts';
import type { Scene, SceneItem } from '../contracts/scene.ts';
import { simulateStock } from '../model/stock.ts';
import type { Pixel, Size } from './chain.ts';

const CAFES_SHOWN = 5;

export function fall(company: Company, days: number) {
  const out = simulateStock(company, days);
  // Cafés in the order they run out; the ones that hold come last.
  const cafes = [...out.cafes]
    .sort((a, b) => (a.day ?? Infinity) - (b.day ?? Infinity))
    .slice(0, CAFES_SHOWN);
  const nameOf = (id: string) => company.cafes.find((c) => c.id === id)!.name;
  const tile = (id: string, label: string, day: number | null): SceneItem => ({
    id,
    label,
    caption: day === null ? 'holds' : `day ${day}`,
    state: day === null ? undefined : 'problem',
  });
  const items = [
    tile('roastery', 'Beans', out.beansOutDay),
    tile('warehouse', 'Warehouse', out.warehouseOutDay),
    ...cafes.map((c) => tile(`cafe:${c.id}`, nameOf(c.id), c.day)),
  ];
  const [first] = cafes;
  const say: [string, ...(string | number)[]] =
    first.day !== null
      ? ['{1} runs out first, on day {0}.', first.day, nameOf(first.id)]
      : days === 0
        ? ['Santos is open: no café runs out.']
        : ['Closed for {0} days, no café runs out.', days];
  return { say, items, lit: first.day === null ? [] : [`cafe:${first.id}`] };
}

/** The same scene with the port closed for another number of days. */
export function fallScene(base: Scene, company: Company, days: number): Scene {
  const { say, items, lit } = fall(company, days);
  const [template, ...values] = say;
  return {
    ...base,
    lit,
    sentence: {
      template,
      slots: Object.fromEntries(
        values.map((v, i) => [String(i), { text: String(v), number: i === 0 }]),
      ),
    },
    data: {
      items,
      links: items.slice(1).map((to, i) => ({ from: items[i].id, to: to.id })),
      closedDays: days,
    },
  };
}

/** One row of standing tiles right of the words. Fallen ones lean further, one after another. */
export function dominoLayout(items: SceneItem[], { width, height }: Size) {
  const left = width / 3 + 48;
  const step = (width - 48 - left) / items.length;
  return items.map((item, i) => ({
    at: [left + step * (i + 0.5), height / 2] as Pixel,
    tile: Math.min(step - 24, 88),
    lean: item.state === 'problem' ? 4 + i * 2 : 0,
  }));
}
