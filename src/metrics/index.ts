// Measures computed from the data. Ratios are fractions (0.25 = 25%), money is GBP.
import type { Dataset, Month, MrrRow } from '../data/types.ts';

const sum = <T>(rows: T[], value: (row: T) => number) => rows.reduce((a, r) => a + value(r), 0);
const inMonth = <T extends { month: Month }>(rows: T[], month: Month) =>
  rows.filter((row) => row.month === month);

export const months = (d: Dataset): Month[] => d.cash.map((row) => row.month);

/** The months of a financial year (December to November), e.g. 2023 = Dec 2022 - Nov 2023. */
export const financialYear = (d: Dataset, year: number): Month[] =>
  months(d).filter((month) => month >= `${year - 1}-12` && month <= `${year}-11`);

export const mrr = (d: Dataset, month: Month) => sum(inMonth(d.mrr, month), (r) => r.closing);
export const arr = (d: Dataset, month: Month) => 12 * mrr(d, month);

/** Subscriptions plus one-off services. */
export const revenue = (d: Dataset, month: Month) =>
  sum(inMonth(d.mrr, month), (r) => r.closing + r.services);

export function totalCosts(d: Dataset, month: Month) {
  return sum(
    inMonth(d.costs, month),
    (c) => c.hosting + c.support + c.sales + c.marketing + c.research + c.administration,
  );
}

export const operatingResult = (d: Dataset, month: Month) =>
  revenue(d, month) - totalCosts(d, month);

export const operatingMargin = (d: Dataset, period: Month[]) =>
  sum(period, (m) => operatingResult(d, m)) / sum(period, (m) => revenue(d, m));

export function grossMargin(d: Dataset, period: Month[]) {
  const income = sum(period, (m) => revenue(d, m));
  const direct = sum(period, (m) => sum(inMonth(d.costs, m), (c) => c.hosting + c.support));
  return (income - direct) / income;
}

/** Monthly retention compounded over the 12 months ending in `month`; null before 12 months exist. */
function retention(d: Dataset, month: Month, kept: (row: MrrRow) => number) {
  const all = months(d);
  const end = all.indexOf(month);
  if (end < 11) return null;
  return all.slice(end - 11, end + 1).reduce((product, m) => {
    const rows = inMonth(d.mrr, m);
    return (product * sum(rows, kept)) / sum(rows, (r) => r.opening);
  }, 1);
}

export const netRetention = (d: Dataset, month: Month) =>
  retention(d, month, (r) => r.opening + r.expansion - r.contraction - r.churned);
export const grossRetention = (d: Dataset, month: Month) =>
  retention(d, month, (r) => r.opening - r.contraction - r.churned);

export const customerCount = (d: Dataset, month: Month) =>
  sum(inMonth(d.customerCounts, month), (r) => r.closing);

/** Share of the customers at the start of the month who left during it. */
export function customerChurn(d: Dataset, month: Month) {
  const rows = inMonth(d.customerCounts, month);
  return sum(rows, (r) => r.lost) / sum(rows, (r) => r.opening);
}

/** Months the cash lasts at the average burn of the last three months; null when not burning. */
export function runway(d: Dataset, month: Month) {
  const end = d.cash.findIndex((row) => row.month === month);
  const recent = d.cash.slice(Math.max(0, end - 2), end + 1);
  const burn = sum(recent, (r) => r.moneyOut - r.moneyIn) / recent.length;
  return burn > 0 ? d.cash[end].closing / burn : null;
}

export function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Won deals as a share of all deals closed in the period. */
export function winRate(d: Dataset, period: Month[]) {
  const closed = d.deals.filter((x) => x.closed && period.includes(x.closed.slice(0, 7) as Month));
  return closed.filter((x) => x.stage === 'won').length / closed.length;
}

/** Sales and marketing cost per new customer. */
export function acquisitionCost(d: Dataset, period: Month[]) {
  const cost = sum(period, (m) => sum(inMonth(d.costs, m), (c) => c.sales + c.marketing));
  return cost / sum(period, (m) => sum(inMonth(d.customerCounts, m), (r) => r.added));
}
