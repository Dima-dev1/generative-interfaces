// The data behind the answer screens. `pick` narrows a source; a value it does not know is ignored.
import {
  CHANNELS,
  DEAL_SOURCES,
  DEPARTMENTS,
  PLANS,
  REGIONS,
  TOPICS,
  type Dataset,
  type Deal,
  type LostCustomer,
  type Month,
} from '../data/types.ts';
import type { BarsData, ListData, MonthsData, Unit } from '../dashboard/types.ts';
import { format, monthName } from './format.ts';
import { financialYear, months, netRetention, totalCosts, winRate } from './index.ts';
import { names } from './names.ts';

const COST_LINES = ['hosting', ...DEPARTMENTS] as const;
const OPEN_STAGES = ['qualified', 'proposal', 'negotiation'] as const;

const total = <T>(rows: T[], value: (row: T) => number) => rows.reduce((a, r) => a + value(r), 0);
const known = <T extends string>(list: readonly T[], pick?: string) => list.find((x) => x === pick);
/** The rows whose `key` is the picked value, or all of them when nothing known is picked. */
function narrow<T, K extends keyof T>(rows: T[], key: K, list: readonly T[K][], pick?: string) {
  return (list as readonly unknown[]).includes(pick) ? rows.filter((r) => r[key] === pick) : rows;
}

function monthly(
  d: Dataset,
  unit: Unit,
  series: [name: string, value: (month: Month) => number][],
  from = 0,
): MonthsData {
  const shown = months(d).slice(from);
  return {
    unit,
    months: shown,
    series: series.map(([name, value]) => ({ name, values: shown.map(value) })),
    marks: d.events.filter((e) => shown.includes(e.month)),
  };
}

const sumIn = <T extends { month: Month }>(rows: T[], month: Month, value: (row: T) => number) =>
  total(
    rows.filter((r) => r.month === month),
    value,
  );

/** The month the data ends in, its financial year, and the last two twelve-month periods. */
export function periods(d: Dataset) {
  const all = months(d);
  const latest = all.at(-1)!;
  const year = Number(latest.slice(0, 4)) + (latest.endsWith('-12') ? 1 : 0);
  return { latest, year, recent: all.slice(-12), before: all.slice(-24, -12) };
}

const inPeriod = (period: Month[], date: string | null) =>
  date !== null && period.includes(date.slice(0, 7) as Month);

/** The three months after the outage. */
export function afterOutage(d: Dataset) {
  const at = months(d).indexOf(d.events.find((e) => e.id === 'outage')!.month);
  return months(d).slice(at + 1, at + 4);
}

function leavers(rows: LostCustomer[], period: string, limit: number): ListData {
  const shown = [...rows].sort((a, b) => b.mrr - a.mrr).slice(0, limit);
  const count = shown.length < rows.length ? `${shown.length} largest of ${rows.length}` : 'All';
  return {
    columns: ['Customer', 'Plan', 'Region', 'Per month'],
    rows: shown.map((c) => [c.name, names[c.plan], names[c.region], format(c.mrr, 'money')]),
    note: `${count} customers lost in ${period}.`,
  };
}

/** Annual recurring revenue added over the twelve months of `period`. */
function arrGrowth(d: Dataset, period: Month[], region: string) {
  const rows = d.mrr.filter((r) => r.region === region && period.includes(r.month));
  return 12 * total(rows, (r) => r.closing - r.opening);
}

function pipeline(key: 'stage' | 'region' | 'plan', ids: readonly string[]) {
  return (rows: Deal[]): BarsData => ({
    unit: 'money',
    items: ids.map((id) => ({
      id,
      label: names[id],
      value: total(
        rows.filter((x) => x[key] === id),
        (x) => x.mrr,
      ),
    })),
    current: 'Open monthly value',
  });
}

const openDeals = (d: Dataset, region?: string) =>
  narrow(
    d.deals.filter((x) => known(OPEN_STAGES, x.stage)),
    'region',
    REGIONS,
    region,
  );

function winBy(d: Dataset, key: 'plan' | 'source', ids: readonly string[]): BarsData {
  const { year } = periods(d);
  const rate = (id: string, y: number) =>
    winRate({ ...d, deals: d.deals.filter((x) => x[key] === id) }, financialYear(d, y));
  return {
    unit: 'percent',
    items: ids.map((id) => ({
      id,
      label: names[id],
      value: rate(id, year),
      previous: rate(id, year - 1),
    })),
    current: `FY${year}`,
    previous: `FY${year - 1}`,
  };
}

export function channelTotals(d: Dataset, period: Month[]) {
  return CHANNELS.map((id) => {
    const rows = d.campaigns.filter((r) => r.channel === id && period.includes(r.month));
    const spend = total(rows, (r) => r.spend);
    const qualified = total(rows, (r) => r.qualifiedLeads);
    const leads = total(rows, (r) => r.leads);
    return { id, name: names[id], spend, leads, qualified, cost: spend / qualified };
  });
}

export function topicTotals(d: Dataset, period: Month[]) {
  return TOPICS.map((id) => ({
    id,
    name: names[id],
    opened: total(
      d.support.filter((r) => r.topic === id && period.includes(r.month)),
      (r) => r.opened,
    ),
  })).sort((a, b) => b.opened - a.opened);
}

/** A ticket measure averaged over the tickets resolved in the month. */
export function perResolved(
  d: Dataset,
  month: Month,
  key: 'resolutionHours' | 'satisfaction',
  topic?: string,
) {
  const rows = narrow(
    d.support.filter((r) => r.month === month),
    'topic',
    TOPICS,
    topic,
  );
  return total(rows, (r) => r[key] * r.resolved) / total(rows, (r) => r.resolved);
}

export const lostCount = (d: Dataset, month: Month) =>
  sumIn(d.customerCounts, month, (r) => r.lost);

export const answerSources: Record<string, (d: Dataset, pick?: string) => unknown> = {
  'customers-lost': (d) => monthly(d, 'count', [['Customers lost', (m) => lostCount(d, m)]]),
  'who-left': (d, pick) => {
    const month = known(months(d), pick);
    const period = month ? [month] : afterOutage(d);
    const label = month
      ? monthName(month)
      : `${monthName(period[0])} to ${monthName(period.at(-1)!)}`;
    const rows = d.lostCustomers.filter((c) => period.includes(c.month));
    return leavers(rows, label, month ? rows.length : 10);
  },
  uptime: (d) =>
    monthly(d, 'percent', [['Uptime', (m) => d.product.find((r) => r.month === m)!.uptime / 100]]),
  'tickets-by-month': (d, pick) => {
    const rows = narrow(d.support, 'topic', TOPICS, pick);
    return monthly(d, 'count', [['Tickets opened', (m) => sumIn(rows, m, (r) => r.opened)]]);
  },
  'new-against-lost': (d) =>
    monthly(d, 'money', [
      ['New', (m) => sumIn(d.mrr, m, (r) => r.added)],
      ['Lost', (m) => sumIn(d.mrr, m, (r) => r.churned)],
    ]),
  'net-retention': (d) =>
    monthly(d, 'percent', [['Net revenue retention', (m) => netRetention(d, m)!]], 11),
  'revenue-movements': (d) =>
    monthly(d, 'money', [
      ['Expansion', (m) => sumIn(d.mrr, m, (r) => r.expansion)],
      ['Contraction', (m) => sumIn(d.mrr, m, (r) => r.contraction)],
      ['Revenue lost', (m) => sumIn(d.mrr, m, (r) => r.churned)],
    ]),
  'largest-losses': (d, pick) => {
    const month = known(months(d), pick);
    const period = month ? [month] : periods(d).recent;
    const rows = d.lostCustomers.filter((c) => period.includes(c.month));
    return leavers(rows, month ? monthName(month) : 'the last 12 months', 8);
  },
  'cash-by-month': (d) =>
    monthly(d, 'money', [['Cash', (m) => d.cash.find((r) => r.month === m)!.closing]]),
  'cash-flow': (d) =>
    monthly(d, 'money', [
      ['Money in', (m) => sumIn(d.cash, m, (r) => r.moneyIn)],
      ['Money out', (m) => sumIn(d.cash, m, (r) => r.moneyOut)],
    ]),
  'region-growth': (d): BarsData => {
    const { recent, before } = periods(d);
    return {
      unit: 'money',
      items: REGIONS.map((id) => ({
        id,
        label: names[id],
        value: arrGrowth(d, recent, id),
        previous: arrGrowth(d, before, id),
      })),
      current: 'ARR added, last 12 months',
      previous: 'Year before',
    };
  },
  'arr-by-region': (d, pick) =>
    monthly(
      d,
      'money',
      (known(REGIONS, pick) ? [known(REGIONS, pick)!] : REGIONS).map((id) => [
        names[id],
        (m) =>
          12 *
          sumIn(
            d.mrr.filter((r) => r.region === id),
            m,
            (r) => r.closing,
          ),
      ]),
    ),
  'customers-by-plan': (d, pick): BarsData => {
    const rows = narrow(d.customerCounts, 'region', REGIONS, pick);
    const { latest, before } = periods(d);
    const count = (plan: string, month: Month) =>
      sumIn(
        rows.filter((r) => r.plan === plan),
        month,
        (r) => r.closing,
      );
    return {
      unit: 'count',
      items: PLANS.map((id) => ({
        id,
        label: names[id],
        value: count(id, latest),
        previous: count(id, before.at(-1)!),
      })),
      current: monthName(latest),
      previous: monthName(before.at(-1)!),
    };
  },
  'cost-lines': (d): BarsData => {
    const { year } = periods(d);
    const sum = (line: (typeof COST_LINES)[number], y: number) =>
      total(financialYear(d, y), (m) => sumIn(d.costs, m, (r) => r[line]));
    return {
      unit: 'money',
      items: COST_LINES.map((id) => ({
        id,
        label: names[id],
        value: sum(id, year),
        previous: sum(id, year - 1),
      })),
      current: `FY${year}`,
      previous: `FY${year - 1}`,
    };
  },
  'costs-by-month': (d, pick) => {
    const line = known(COST_LINES, pick);
    return monthly(d, 'money', [
      line
        ? [names[line], (m) => sumIn(d.costs, m, (r) => r[line])]
        : ['All costs', (m) => totalCosts(d, m)],
    ]);
  },
  'revenue-against-costs': (d) =>
    monthly(d, 'money', [
      ['Revenue', (m) => sumIn(d.mrr, m, (r) => r.closing + r.services)],
      ['Costs', (m) => totalCosts(d, m)],
    ]),
  'pipeline-by-stage': (d, pick) => pipeline('stage', OPEN_STAGES)(openDeals(d, pick)),
  'pipeline-by-region': (d) => pipeline('region', REGIONS)(openDeals(d)),
  'pipeline-by-plan': (d, pick) => pipeline('plan', PLANS)(openDeals(d, pick)),
  'open-deals': (d, pick): ListData => ({
    columns: ['Company', 'Stage', 'Region', 'Monthly value'],
    rows: [...openDeals(d, pick)]
      .sort((a, b) => b.mrr - a.mrr)
      .slice(0, 8)
      .map((x) => [x.company, names[x.stage], names[x.region], format(x.mrr, 'money')]),
    note: `The largest open deals in ${known(REGIONS, pick) ? names[pick!] : 'all regions'}.`,
  }),
  'win-rate-by-year': (d): BarsData => {
    const { year } = periods(d);
    return {
      unit: 'percent',
      items: [3, 2, 1, 0].map((back) => ({
        id: `FY${year - back}`,
        label: `FY${year - back}`,
        value: winRate(d, financialYear(d, year - back)),
      })),
    };
  },
  'win-rate-by-plan': (d) => winBy(d, 'plan', PLANS),
  'win-rate-by-source': (d) => winBy(d, 'source', DEAL_SOURCES),
  'won-and-lost': (d) => {
    const count = (stage: Deal['stage']) => (m: Month) =>
      d.deals.filter((x) => x.stage === stage && inPeriod([m], x.closed)).length;
    return monthly(d, 'count', [
      ['Won', count('won')],
      ['Lost', count('lost')],
    ]);
  },
  'tickets-by-topic': (d): BarsData => {
    const { recent, before } = periods(d);
    const earlier = topicTotals(d, before);
    return {
      unit: 'count',
      items: topicTotals(d, recent).map((t, i) => ({
        id: t.id,
        label: t.name,
        value: t.opened,
        previous: earlier[i].opened,
      })),
      current: 'Last 12 months',
      previous: 'Year before',
    };
  },
  'resolution-time': (d, pick) =>
    monthly(d, 'days', [
      ['Time to resolve', (m) => perResolved(d, m, 'resolutionHours', pick) / 24],
    ]),
  satisfaction: (d, pick) =>
    monthly(d, 'score', [
      ['Satisfaction, out of 5', (m) => perResolved(d, m, 'satisfaction', pick)],
    ]),
  'cost-per-lead': (d): BarsData => {
    const { recent, before } = periods(d);
    const earlier = channelTotals(d, before);
    return {
      unit: 'money',
      items: channelTotals(d, recent).map((c, i) => ({
        id: c.id,
        label: c.name,
        value: c.cost,
        previous: earlier[i].cost,
      })),
      current: 'Last 12 months',
      previous: 'Year before',
    };
  },
  'spend-by-month': (d, pick) => {
    const rows = narrow(d.campaigns, 'channel', CHANNELS, pick);
    return monthly(d, 'money', [['Campaign spend', (m) => sumIn(rows, m, (r) => r.spend)]]);
  },
  'leads-by-month': (d, pick) => {
    const rows = narrow(d.campaigns, 'channel', CHANNELS, pick);
    return monthly(d, 'count', [
      ['Qualified leads', (m) => sumIn(rows, m, (r) => r.qualifiedLeads)],
    ]);
  },
  'channel-table': (d): ListData => ({
    columns: ['Channel', 'Spend', 'Leads', 'Qualified', 'Per qualified lead'],
    rows: channelTotals(d, periods(d).recent).map((c) => [
      c.name,
      format(c.spend, 'money'),
      format(c.leads, 'count'),
      format(c.qualified, 'count'),
      format(c.cost, 'money'),
    ]),
    note: 'The last 12 months.',
  }),
};
