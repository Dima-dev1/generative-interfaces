import { DEPARTMENTS } from '../src/data/types.ts';
import type { Dataset, Department } from '../src/data/types.ts';
import { MONTHS, monthAt, SLOWDOWN } from './calendar.ts';
import type { Random } from './random.ts';

/** Headcount, costs and cash, month by month. Returns the campaign spend of the month. */
export function createFinance(random: Random, data: Dataset) {
  const noise = (spread: number) => random.between(1 - spread, 1 + spread);
  let cash = 30_000_000;
  let receivables = 1_900_000;
  return (t: number, revenue: number) => {
    const month = monthAt(t);
    const year = Math.floor(t / 12);
    // Headcount: steady hiring, then a slowdown.
    const heads = 150 + 4.8 * Math.min(t, SLOWDOWN - 1) + 1.7 * Math.max(0, t - SLOWDOWN + 1);
    const shares: Record<Department, number> = {
      support: 0.18,
      sales: 0.23,
      marketing: 0.09,
      research: 0.38,
      administration: 0.12,
    };
    const perHead: Record<Department, number> = {
      support: 4_700,
      sales: 6_900,
      marketing: 6_000,
      research: 7_300,
      administration: 5_800,
    };
    const payroll = {} as Record<Department, number>;
    for (const department of DEPARTMENTS) {
      const headcount = Math.round(heads * shares[department]);
      const costPerHead = Math.round(perHead[department] * 1.035 ** year);
      payroll[department] = headcount * costPerHead;
      data.headcount.push({ month, department, headcount, costPerHead });
    }

    // Costs follow a planned operating margin that moves towards break-even.
    const margin = -0.29 + (0.285 * t) / (MONTHS - 1) + random.between(-0.01, 0.01);
    const hosting = Math.round(revenue * 0.165 * noise(0.04));
    const support = payroll.support + Math.round(revenue * 0.022 * noise(0.08));
    const fixed =
      hosting +
      support +
      payroll.sales +
      payroll.marketing +
      payroll.research +
      payroll.administration;
    const other = Math.max(revenue * (1 - margin) - fixed, revenue * 0.1);
    const spend = Math.round(other * 0.36);
    const costs = {
      month,
      hosting,
      support,
      sales: payroll.sales + Math.round(other * 0.21),
      marketing: payroll.marketing + spend,
      research: payroll.research + Math.round(other * 0.19),
      administration: payroll.administration + Math.round(other * 0.24),
    };
    data.costs.push(costs);

    const billed = Math.round(revenue * noise(0.02));
    const collected = Math.round(receivables * 0.8 + billed * 0.15);
    const moneyOut =
      costs.hosting +
      costs.support +
      costs.sales +
      costs.marketing +
      costs.research +
      costs.administration;
    data.cash.push({
      month,
      opening: cash,
      moneyIn: collected,
      moneyOut,
      closing: cash + collected - moneyOut,
      receivablesOpening: receivables,
      billed,
      collected,
      receivablesClosing: receivables + billed - collected,
    });
    cash += collected - moneyOut;
    receivables += billed - collected;
    return spend;
  };
}
