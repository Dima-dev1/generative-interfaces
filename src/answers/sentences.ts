// One sentence per question, computed from the data set. Server only.
import { dataset as d } from '../data/index.ts';
import type { Month } from '../data/types.ts';
import { afterOutage, channelTotals, lostCount, perResolved, periods } from '../metrics/answers.ts';
import { topicTotals } from '../metrics/answers.ts';
import { isLongRunway } from '../metrics/changes.ts';
import { format, formatUnit, monthName } from '../metrics/format.ts';
import * as measure from '../metrics/index.ts';
import { names } from '../metrics/names.ts';

const total = <T>(rows: T[], value: (row: T) => number) => rows.reduce((a, r) => a + value(r), 0);
const rowsIn = <T extends { month: Month }>(rows: T[], period: Month[]) =>
  rows.filter((r) => period.includes(r.month));
const percent = (value: number) => format(value, 'percent');
const money = (value: number) => format(value, 'money');
const moved = (now: number, before: number) =>
  `${now < before ? 'down' : 'up'} ${percent(Math.abs(now / before - 1))}`;

function churn() {
  const after = afterOutage(d);
  const all = measure.months(d);
  const outage = d.events.find((e) => e.id === 'outage')!.month;
  const first = all.indexOf(after[0]);
  const before = all.slice(first - 3, first);
  const lost = (period: Month[]) => total(period, (m) => lostCount(d, m));
  const churned = (m: Month) => total(rowsIn(d.mrr, [m]), (r) => r.churned);
  const uptime = d.product.find((r) => r.month === outage)!.uptime / 100;
  const satisfaction = perResolved(d, outage, 'satisfaction');
  const year = all.filter((m) => m.startsWith(outage.slice(0, 4)) && !after.includes(m));
  const larger = year.sort((a, b) => churned(b) - churned(a))[0];
  const other =
    churned(larger) > Math.max(...after.map(churned))
      ? ` ${monthName(larger)} lost fewer customers (${lostCount(d, larger)}) but more monthly recurring revenue (${money(churned(larger))}).`
      : '';
  return `Customers lost went from ${lost(before)} to ${lost(after)} in the three months after the ${monthName(outage)} outage, when uptime was ${formatUnit(uptime, 'percent')} and satisfaction ${satisfaction.toFixed(1)} out of 5.${other}`;
}

function growth() {
  const { year } = periods(d);
  const end = (y: number) => measure.arr(d, measure.financialYear(d, y).at(-1)!);
  const rate = (y: number) => percent(end(y) / end(y - 1) - 1);
  return `Annual recurring revenue is ${money(end(year))}: it grew ${rate(year)} in FY${year}, after ${rate(year - 1)} in FY${year - 1}.`;
}

function retention() {
  const { latest, recent } = periods(d);
  const kept = measure.netRetention(d, latest)!;
  const rows = rowsIn(d.mrr, recent);
  return `Net revenue retention is ${percent(kept)}: over 12 months expansion added ${money(total(rows, (r) => r.expansion))} of monthly revenue, while lost customers took ${money(total(rows, (r) => r.churned))} and contraction ${money(total(rows, (r) => r.contraction))}.`;
}

function cash() {
  const { latest } = periods(d);
  const left = measure.runway(d, latest);
  const lasts =
    left === null
      ? 'it did not fall over the last three months'
      : isLongRunway(left)
        ? 'at the rate of the last three months it lasts more than 5 years'
        : `at the rate of the last three months it lasts ${Math.floor(left)} months`;
  return `Cash is ${money(d.cash.at(-1)!.closing)}, and ${lasts}.`;
}

function regions() {
  const { recent } = periods(d);
  const rows = rowsIn(d.mrr, recent);
  const added = (region?: string) =>
    12 *
    total(
      rows.filter((r) => !region || r.region === region),
      (r) => r.closing - r.opening,
    );
  const [top] = [...new Set(rows.map((r) => r.region))].sort((a, b) => added(b) - added(a));
  return `${names[top]} added the most in the last 12 months: ${money(added(top))} of ${money(added())} new annual recurring revenue, net of losses.`;
}

function costs() {
  const { year } = periods(d);
  const sum = (y: number) => total(measure.financialYear(d, y), (m) => measure.totalCosts(d, m));
  const lines = ['hosting', 'support', 'sales', 'marketing', 'research', 'administration'] as const;
  const line = (key: (typeof lines)[number]) =>
    total(rowsIn(d.costs, measure.financialYear(d, year)), (r) => r[key]);
  const [top] = [...lines].sort((a, b) => line(b) - line(a));
  return `Costs were ${money(sum(year))} in FY${year}, ${moved(sum(year), sum(year - 1))} on FY${year - 1}; ${names[top].toLowerCase()} is the largest line at ${money(line(top))}.`;
}

function pipeline() {
  const open = d.deals.filter((x) => x.stage !== 'won' && x.stage !== 'lost');
  const late = open.filter((x) => x.stage === 'negotiation');
  return `${open.length} deals worth ${money(total(open, (x) => x.mrr))} a month are open; ${money(total(late, (x) => x.mrr))} of it is in negotiation.`;
}

function winRate() {
  const { year } = periods(d);
  const rate = (y: number) => percent(measure.winRate(d, measure.financialYear(d, y)));
  return `We won ${rate(year)} of the deals closed in FY${year}, against ${rate(year - 1)} in FY${year - 1}.`;
}

function topics() {
  const totals = topicTotals(d, periods(d).recent).sort((a, b) => b.opened - a.opened);
  return `${totals[0].name} caused the most tickets in the last 12 months: ${format(totals[0].opened, 'count')} of ${format(
    total(totals, (t) => t.opened),
    'count',
  )}.`;
}

function leads() {
  const [first, ...rest] = channelTotals(d, periods(d).recent).sort((a, b) => a.cost - b.cost);
  const last = rest.at(-1)!;
  return `Over the last 12 months a qualified lead cost least through ${first.name.toLowerCase()} (${money(first.cost)}) and most through ${last.name.toLowerCase()} (${money(last.cost)}).`;
}

export const sentences: Record<string, () => string> = {
  'support-9': churn,
  'management-4': retention,
  'management-6': cash,
  'management-7': regions,
  'management-2': growth,
  'finance-3': costs,
  'sales-2': pipeline,
  'sales-3': winRate,
  'support-6': topics,
  'marketing-5': leads,
};
