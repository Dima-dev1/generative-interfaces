// Day-by-day stock of the main blend while the port of Santos is closed. Pure: the browser runs it.
import type { Company } from '../contracts/data.ts';

export type Choice = 'wait' | 'colombian' | 'fewer';

const ROAST_LOSS = 0.16;
const HORIZON = 150;
/** With fewer blends sold, this share of the usual main blend is still used. */
const FEWER = 0.6;
const ROASTED_PER_DAY = 330;

export interface Outcome {
  /** Day each stock can first not give what is asked of it; null if it never does. */
  beansOutDay: number | null;
  warehouseOutDay: number | null;
  cafes: { id: string; day: number | null }[];
  firstCafeDay: number | null;
  shipsWaiting: number;
  /** Weeks the Brazilian beans in Bristol last today. */
  weeksInBristol: number;
  /** Extra cost of Colombian beans in place of Brazilian ones. */
  extraPerWeek: number;
}

export function simulateStock(
  company: Company,
  closedDays: number,
  choice: Choice = 'wait',
): Outcome {
  const [main] = company.products;
  const brazil = company.farms.find((f) => f.portId === 'santos')!;
  const colombia = company.farms.find((f) => f.portId === 'cartagena')!;
  const colombiaDays = company.ports.find((p) => p.id === 'cartagena')!.seaDays;
  const demand = choice === 'fewer' ? FEWER : 1;
  const greenPerKg = main.blend[brazil.id] / (1 - ROAST_LOSS);
  const use = company.cafes.map((c) => c.cupsPerDay * main.share * 0.018 * demand);
  const other = company.stock.otherKgPerDay * demand;
  const dailyGreen = (use.reduce((a, b) => a + b, 0) + other) * greenPerKg;

  // A ship due to leave while the port is closed leaves on the day it opens.
  const waits = (departs: number) => departs >= 0 && departs < closedDays;
  const arrivals = company.shipments
    .filter((s) => s.farmId === brazil.id)
    .map((s) => ({ day: s.arrives + (waits(s.departs) ? closedDays - s.departs : 0), kg: s.kg }));

  let green = company.stock.greenKg[brazil.id];
  let warehouse = company.stock.warehouseKg;
  const shelves = company.cafes.map((c) => c.stockKg);
  const cafeOut: (number | null)[] = company.cafes.map(() => null);
  let beansOutDay: number | null = null;
  let warehouseOutDay: number | null = null;

  for (let day = 0; day < HORIZON; day++) {
    for (const arrival of arrivals) if (arrival.day === day) green += arrival.kg;
    // Colombian beans ordered today take Brazil's place until Brazil can deliver again.
    const substitute = choice === 'colombian' && closedDays > 0 && day >= colombiaDays;

    const wanted = Math.min(ROASTED_PER_DAY, company.stock.warehouseKg - warehouse);
    const roasted = substitute ? wanted : Math.min(wanted, green / greenPerKg);
    if (roasted < wanted) beansOutDay ??= day;
    green = Math.max(0, green - roasted * greenPerKg);
    warehouse += roasted;

    const send = (kg: number) => {
      const sent = Math.min(kg, warehouse);
      if (sent < kg) warehouseOutDay ??= day;
      warehouse -= sent;
      return sent;
    };
    send(other);
    company.cafes.forEach((cafe, i) => {
      if (day % 7 === cafe.deliveryDay) shelves[i] += send(Math.max(0, cafe.targetKg - shelves[i]));
      if (shelves[i] < use[i]) cafeOut[i] ??= day;
      shelves[i] = Math.max(0, shelves[i] - use[i]);
    });
  }

  const days = cafeOut.filter((day) => day !== null);
  return {
    beansOutDay,
    warehouseOutDay,
    cafes: company.cafes.map((c, i) => ({ id: c.id, day: cafeOut[i] })),
    firstCafeDay: days.length ? Math.min(...days) : null,
    shipsWaiting: company.shipments.filter(
      (s) => company.farms.find((f) => f.id === s.farmId)!.portId === 'santos' && waits(s.departs),
    ).length,
    weeksInBristol: company.stock.greenKg[brazil.id] / (dailyGreen * 7),
    extraPerWeek: dailyGreen * 7 * (colombia.pricePerKg - brazil.pricePerKg),
  };
}
