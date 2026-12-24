// Every number an answer shows is worked out here, from the data.
import type { SceneItem } from '../contracts/scene.ts';
import { dataset } from '../data/index.ts';
import { money } from '../model/money.ts';
import { simulateStock } from '../model/stock.ts';

export const { company, months, daily } = dataset;
export { money };

export const CLOSED_DAYS = 60;
export const closed = simulateStock(company, CLOSED_DAYS);
export const substitute = simulateStock(company, CLOSED_DAYS, 'colombian');

export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
export const percent = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;
const best = <T>(list: T[], score: (t: T) => number) =>
  list.reduce((a, b) => (score(b) > score(a) ? b : a));

export const [main] = company.products;
export const brazil = company.farms.filter((f) => f.country === 'Brazil');
const fromBrazil = (blend: Record<string, number>) => sum(brazil.map((f) => blend[f.id] ?? 0));
export const brazilShare = sum(company.products.map((p) => p.share * fromBrazil(p.blend)));
export const farmShare = (id: string) =>
  sum(company.products.map((p) => p.share * (p.blend[id] ?? 0)));
export const topFarm = best(company.farms, (f) => farmShare(f.id));
export const topProduct = best(company.products, (p) => p.share);

/** Great-circle distance from the roastery, in kilometres. */
export function distance([lat, lon]: [number, number]): number {
  const rad = Math.PI / 180;
  const [a, b] = company.roastery.at;
  const cos =
    Math.sin(a * rad) * Math.sin(lat * rad) +
    Math.cos(a * rad) * Math.cos(lat * rad) * Math.cos((lon - b) * rad);
  return 6371 * Math.acos(Math.min(1, cos));
}
export const farFarm = best(company.farms, (f) => distance(f.at));

export const port = (id: string) => company.ports.find((p) => p.id === id)!;
export const person = (id: string) => company.people.find((p) => p.id === id)!;
export const buyer = company.people.find((p) => p.role === 'Bean buyer')!;
/** The buyer's manager says yes to a new supplier. */
export const decider = person(buyer.managerId!);
export const technician = company.people.find((p) => p.role === 'Machine technician')!;
export const warehouseLead = company.people.find((p) => p.role.startsWith('Warehouse lead'))!;

const sales = (m: (typeof months)[number]) => m.cafeSales + m.bagSales + m.wholesaleSales;
const year = months.slice(-12);
const before = months.slice(-24, -12);
export const total = sum(year.map(sales));
export const totalBefore = sum(before.map(sales));
export const channels = [
  { id: 'cafes', label: 'Cafés', value: sum(year.map((m) => m.cafeSales)) },
  { id: 'bags', label: 'Bags', value: sum(year.map((m) => m.bagSales)) },
  { id: 'wholesale', label: 'Wholesale', value: sum(year.map((m) => m.wholesaleSales)) },
];
export const roastedTonnes = sum(year.map((m) => m.roastedKg)) / 1000;
export const lostKg = sum(year.map((m) => m.lostKg));
export const lostMoney = lostKg * company.farms[0].pricePerKg;

const cups = daily.cupsByCafe;
const recent = (id: string, from: number, to?: number) => sum(cups[id].slice(from, to));
export const cafeYear = (id: string) => recent(id, -365);
/** Last eight weeks against the eight before. */
const trend = (id: string) => recent(id, -56) / recent(id, -112, -56);
export const struggling = best(company.cafes, (c) => -trend(c.id));
export const drop = percent(1 - trend(struggling.id), 1);
export const topCafe = best(company.cafes, (c) => cafeYear(c.id));

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const start = new Date(`${daily.from}T00:00:00Z`).getUTCDay();
export const week = WEEKDAYS.map((label, weekday) => {
  const days = daily.coldShare.flatMap((_, i) => ((start + i) % 7 === weekday ? [i] : []));
  const served = sum(days.map((i) => sum(company.cafes.map((c) => cups[c.id][i]))));
  return { label, cups: Math.round(served / days.length) };
});
export const busiest = best(week, (d) => d.cups);
const hotDays = [...daily.coldShare].sort((a, b) => b - a).slice(0, 14);
export const hotShare = sum(hotDays) / hotDays.length;

export const leeds = company.cafes.filter((c) => c.city === 'Leeds');
export const average = (list: typeof company.cafes) =>
  Math.round(sum(list.map((c) => c.cupsPerDay)) / list.length);

const dailyUse = (c: (typeof company.cafes)[number]) => c.cupsPerDay * main.share * 0.018;
export const shelfDays = Math.floor(Math.min(...company.cafes.map((c) => c.stockKg / dailyUse(c))));
export const warehouseDays = Math.floor(
  company.stock.warehouseKg / (sum(company.cafes.map(dailyUse)) + company.stock.otherKgPerDay),
);
export const pence = (id: string) => company.cup.find((p) => p.id === id)!.pence;
export const nextShip = best(
  company.shipments.filter((s) => s.arrives >= 0),
  (s) => -s.arrives,
);

// Items of the pictures.
export const item = (id: string, label: string, caption?: string): SceneItem => ({
  id,
  label,
  caption,
});
export const personItem = (id: string) => item(`person:${id}`, person(id).name, person(id).role);
export const cafeItem = (c: (typeof company.cafes)[number], caption: string) =>
  item(`cafe:${c.id}`, c.name, caption);
