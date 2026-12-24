import { DEAL_SOURCES, PLANS, REGIONS } from '../src/data/types.ts';
import type { Dataset, Deal, Plan, Region } from '../src/data/types.ts';
import { addDays, dayIn, MONTHS, NORDICS } from './calendar.ts';
import {
  CYCLE_DAYS,
  NAME_END,
  NAME_START,
  OWNERS,
  PLAN_WEIGHTS,
  regionWeights,
} from './company.ts';
import type { Random } from './random.ts';

type AddDeal = (fields: Omit<Deal, 'id' | 'owner' | 'source'>) => void;

export function createDeals(random: Random, data: Dataset) {
  let dealCount = 0;
  const deal: AddDeal = (fields) =>
    data.deals.push({
      id: `D${String(++dealCount).padStart(5, '0')}`,
      ...fields,
      owner: random.pick(OWNERS),
      source: random.weighted(DEAL_SOURCES, [42, 30, 18, 10]),
    });
  const createdBefore = (closed: string, plan: Plan, region: Region) => {
    const created = addDays(closed, -Math.round(CYCLE_DAYS[plan] * random.between(0.5, 1.5)));
    const opened = dayIn(NORDICS, 1);
    return region === 'nordics' && created < opened ? opened : created;
  };
  return { deal, createdBefore };
}

export function addPipeline(random: Random, deal: AddDeal, newSize: (plan: Plan) => number) {
  const newPlan = () => random.weighted(PLANS, PLAN_WEIGHTS);
  // Open pipeline at the end of the data.
  const stages = ['qualified', 'proposal', 'negotiation'] as const;
  for (let i = 0; i < 180; i++) {
    const plan = newPlan();
    const region = random.weighted(REGIONS, regionWeights(MONTHS - 1));
    const created = addDays('2026-11-30', -random.int(0, CYCLE_DAYS[plan]));
    const company = `${random.pick(NAME_START)} ${random.pick(NAME_END)}`;
    const stage = random.weighted(stages, [50, 30, 20]);
    deal({
      company,
      stage,
      mrr: Math.round(newSize(plan) * 1.24),
      region,
      plan,
      created,
      closed: null,
    });
  }
}
