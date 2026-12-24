// Revenue of one financial year against the one before, by plan or region.
import { PLANS, REGIONS, type Dataset, type Month, type Plan, type Region } from '../data/types.ts';
import { financialYear } from './index.ts';

const names: Record<Plan | Region, string> = {
  team: 'Team',
  business: 'Business',
  enterprise: 'Enterprise',
  'uk-ie': 'UK and Ireland',
  dach: 'DACH',
  nordics: 'Nordics',
  na: 'North America',
};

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
