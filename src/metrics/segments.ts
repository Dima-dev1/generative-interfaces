// Revenue of one financial year against the one before, by plan or region.
import { PLANS, REGIONS, type Dataset, type Month } from '../data/types.ts';
import { financialYear } from './index.ts';
import { names } from './names.ts';

export interface Segment {
  name: string;
  current: number;
  previous: number;
}

export function revenueBy(d: Dataset, key: 'plan' | 'region', year: number): Segment[] {
  const total = (months: Month[], id: string) =>
    d.mrr
      .filter((row) => row[key] === id && months.includes(row.month))
      .reduce((sum, row) => sum + row.closing + row.services, 0);
  const current = financialYear(d, year);
  const previous = financialYear(d, year - 1);
  return (key === 'plan' ? PLANS : REGIONS).map((id) => ({
    name: names[id],
    current: total(current, id),
    previous: total(previous, id),
  }));
}
