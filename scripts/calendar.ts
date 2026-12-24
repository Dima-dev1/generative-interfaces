// The simulated months, the story's turning points and the planned growth path.
import type { Month } from '../src/data/types.ts';

export const MONTHS = 48;
export const NORDICS = 16; // Apr 2024
export const PRICE_CHANGE = 21; // Sep 2024
export const OUTAGE = 27; // Mar 2025
export const SLOWDOWN = 31; // Jul 2025
export const LOST_CUSTOMER = 38; // Feb 2026

/** Month 0 is Dec 2022; negative indexes are earlier. */
export const monthAt = (index: number) =>
  new Date(Date.UTC(2022, 11 + index, 1)).toISOString().slice(0, 7) as Month;
export const dayIn = (index: number, day: number) =>
  `${monthAt(index)}-${String(day).padStart(2, '0')}`;
export const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);

/** MRR at the start of the data and at each financial year end. */
export const MRR_PATH = [1_550_000, 2_250_000, 3_020_000, 3_820_000, 4_650_000];
/** Quarter ends are strong; August and December are quiet. */
export const season = (index: number) => {
  const calendar = Number(monthAt(index).slice(5));
  if (calendar === 8 || calendar === 12) return 0.6;
  return [3, 6, 9, 11].includes(calendar) ? 1.35 : 1;
};
export const targetMrr = (index: number) => {
  const year = Math.floor(index / 12);
  const weights = Array.from({ length: 12 }, (_, i) => season(year * 12 + i));
  const done = weights.slice(0, (index % 12) + 1).reduce((a, b) => a + b, 0);
  const all = weights.reduce((a, b) => a + b, 0);
  return MRR_PATH[year] + ((MRR_PATH[year + 1] - MRR_PATH[year]) * done) / all;
};
