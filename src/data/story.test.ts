import { describe, expect, it } from 'vitest';
import * as metrics from '../metrics/index.ts';
import { dataset as d } from './index.ts';
import { PLANS, PRIORITIES } from './types.ts';
import type { Month } from './types.ts';

const months = metrics.months(d);
const index = (month: Month) => months.indexOf(month);
const years = [2023, 2024, 2025, 2026];
const fy = (year: number) => metrics.financialYear(d, year);
const sum = <T>(rows: T[], value: (row: T) => number) => rows.reduce((a, r) => a + value(r), 0);
const mean = (values: number[]) => sum(values, (v) => v) / values.length;
const within = (value: number, low: number, high: number, label = '') => {
  expect(value, label).toBeGreaterThanOrEqual(low);
  expect(value, label).toBeLessThanOrEqual(high);
};
const at = <T extends { month: Month }>(rows: T[], month: Month) =>
  rows.filter((r) => r.month === month);

describe('ranges', () => {
  it('ARR and its growth', () => {
    within(metrics.arr(d, '2022-12'), 17e6, 22e6);
    within(metrics.arr(d, '2026-11'), 50e6, 62e6);
    // FY2023 has no earlier year end, so it grows from the opening of its first month.
    let before = 12 * sum(at(d.mrr, '2022-12'), (r) => r.opening);
    const growth = years.map((year) => {
      const end = metrics.arr(d, fy(year).at(-1)!);
      const value = end / before - 1;
      before = end;
      return value;
    });
    within(growth[0], 0.35, 0.55, 'FY2023');
    within(growth[3], 0.15, 0.28, 'FY2026');
    expect(growth).toEqual([...growth].sort((a, b) => b - a));
  });

  it('margins', () => {
    for (const year of years) within(metrics.grossMargin(d, fy(year)), 0.7, 0.82, `${year}`);
    within(metrics.operatingMargin(d, fy(2023)), -0.35, -0.15);
    within(metrics.operatingMargin(d, fy(2026)), -0.1, 0.02);
    within(metrics.operatingMargin(d, months.slice(-3)), -0.05, 0.05);
  });

  it('retention and churn', () => {
    for (const month of months.slice(11)) {
      within(metrics.netRetention(d, month)!, 1.02, 1.22, `net ${month}`);
      within(metrics.grossRetention(d, month)!, 0.84, 0.95, `gross ${month}`);
    }
    for (const month of months) within(metrics.customerChurn(d, month), 0.003, 0.02, month);
  });

  it('cash and runway', () => {
    for (const row of d.cash) {
      expect(row.closing).toBeGreaterThanOrEqual(8e6);
      const runway = metrics.runway(d, row.month);
      if (runway !== null) expect(runway, row.month).toBeGreaterThanOrEqual(18);
    }
  });

  it('win rate and cost of winning a customer', () => {
    for (const year of years) {
      within(metrics.winRate(d, fy(year)), 0.18, 0.32, `win ${year}`);
      within(metrics.acquisitionCost(d, fy(year)), 20_000, 80_000, `cost ${year}`);
    }
  });

  it('sales cycle, first reply, satisfaction and uptime', () => {
    const limits = { team: [20, 60], business: [40, 100], enterprise: [80, 180] };
    for (const plan of PLANS) {
      const days = d.deals
        .filter((x) => x.plan === plan && x.closed)
        .map((x) => (Date.parse(x.closed!) - Date.parse(x.created)) / 86_400_000);
      within(metrics.median(days), limits[plan][0], limits[plan][1], plan);
    }
    const replies = { urgent: [0.2, 2], high: [0.5, 6], normal: [2, 16], low: [4, 36] };
    for (const month of months.filter((m) => m !== '2025-03')) {
      for (const priority of PRIORITIES) {
        const rows = at(d.support, month).filter((r) => r.priority === priority);
        const reply = metrics.median(rows.map((r) => r.firstReplyHours));
        within(reply, replies[priority][0], replies[priority][1], `${priority} ${month}`);
      }
      within(at(d.product, month)[0].uptime, 99.9, 99.995, month);
    }
    for (const row of d.support) within(row.satisfaction, 3.5, 4.8);
  });

  it('seasons and headcount', () => {
    const added = (pick: number[]) =>
      mean(
        months
          .filter((m) => pick.includes(Number(m.slice(5))))
          .map((m) => sum(at(d.mrr, m), (r) => r.added)),
      );
    expect(added([3, 6, 9])).toBeGreaterThan(added([1, 4, 7, 10]));
    expect(added([8, 12])).toBeLessThan(added([1, 4, 7, 10]));
    const heads = (m: Month) => sum(at(d.headcount, m), (r) => r.headcount);
    within(heads('2022-12'), 140, 165);
    within(heads('2026-11'), 310, 350);
  });
});

describe('events', () => {
  it('Nordics opens in April 2024', () => {
    const opened = '2024-04';
    for (const r of d.mrr)
      if (r.region === 'nordics' && r.month < opened) expect(r.closing).toBe(0);
    for (const r of d.customerCounts) {
      if (r.region === 'nordics' && r.month < opened) expect(r.closing).toBe(0);
    }
    expect(d.deals.filter((x) => x.region === 'nordics' && x.created < opened)).toEqual([]);
    const nordics = (m: Month) =>
      sum(
        at(d.mrr, m).filter((r) => r.region === 'nordics'),
        (r) => r.closing,
      );
    expect(nordics('2024-04')).toBeGreaterThan(0);
    expect(nordics('2025-04')).toBeGreaterThan(nordics('2024-04'));
    expect(nordics('2026-11')).toBeGreaterThan(nordics('2025-04'));
  });

  it('price change in September 2024', () => {
    const i = index('2024-09');
    const dealValue = (period: Month[]) =>
      mean(
        d.deals
          .filter((x) => x.stage === 'won' && period.includes(x.closed!.slice(0, 7) as Month))
          .map((x) => x.mrr),
      );
    expect(dealValue(months.slice(i, i + 6))).toBeGreaterThan(dealValue(months.slice(i - 6, i)));
    const team = <T extends { month: Month; plan: string }>(rows: T[], period: Month[]) =>
      rows.filter((r) => r.plan === 'team' && period.includes(r.month));
    const lost = (p: Month[]) => sum(team(d.customerCounts, p), (r) => r.lost) / p.length;
    const contracted = (p: Month[]) => sum(team(d.mrr, p), (r) => r.contraction) / p.length;
    const during = months.slice(i, i + 3);
    const before = months.slice(i - 6, i);
    expect(lost(during)).toBeGreaterThan(1.3 * lost(before));
    expect(contracted(during)).toBeGreaterThan(1.3 * contracted(before));
  });

  it('serious outage in March 2025', () => {
    const i = index('2025-03');
    expect(at(d.product, '2025-03')[0].uptime).toBeLessThan(99.6);
    const tickets = (m: Month) => sum(at(d.support, m), (r) => r.opened);
    const happy = (m: Month) => mean(at(d.support, m).map((r) => r.satisfaction));
    expect(tickets(months[i])).toBeGreaterThan(1.3 * tickets(months[i - 1]));
    expect(happy(months[i])).toBeLessThan(happy(months[i - 1]) - 0.3);
    const churn = (p: Month[]) => mean(p.map((m) => metrics.customerChurn(d, m)));
    expect(churn(months.slice(i + 1, i + 4))).toBeGreaterThan(1.2 * churn(months.slice(i - 3, i)));
  });

  it('hiring slows from July 2025', () => {
    const i = index('2025-07');
    const heads = (at_: number) => sum(at(d.headcount, months[at_]), (r) => r.headcount);
    const after = (heads(47) - heads(i - 1)) / (47 - i + 1);
    const before = (heads(i - 1) - heads(i - 13)) / 12;
    expect(after).toBeLessThan(before / 2);
  });

  it('a large Enterprise DACH customer leaves in February 2026', () => {
    const i = index('2026-02');
    const churned = (m: Month) =>
      sum(
        at(d.mrr, m).filter((r) => r.plan === 'enterprise' && r.region === 'dach'),
        (r) => r.churned,
      );
    expect(churned('2026-02')).toBeGreaterThanOrEqual(60_000);
    const all = (m: Month) => sum(at(d.mrr, m), (r) => r.churned);
    expect(all(months[i])).toBeGreaterThan(2 * mean(months.slice(i - 6, i).map(all)));
    for (const measure of [metrics.netRetention, metrics.grossRetention]) {
      expect(measure(d, months[i])!).toBeLessThan(measure(d, months[i - 1])! - 0.01);
    }
  });

  it('lists the five events', () => {
    expect(d.events.map((e) => e.month)).toEqual([
      '2024-04',
      '2024-09',
      '2025-03',
      '2025-07',
      '2026-02',
    ]);
  });
});
