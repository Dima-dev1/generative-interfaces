import { describe, expect, it } from 'vitest';
import * as metrics from '../metrics/index.ts';
import { dataset as d } from './index.ts';
import { PLANS, REGIONS } from './types.ts';

const months = metrics.months(d);
const at = <T extends { month: string }>(rows: T[], month: string) =>
  rows.filter((row) => row.month === month);
const sum = <T>(rows: T[], value: (row: T) => number) => rows.reduce((a, r) => a + value(r), 0);
const segments = PLANS.flatMap((plan) => REGIONS.map((region) => ({ plan, region })));

describe('agreements, all 48 months', () => {
  it('has 48 months from Dec 2022 to Nov 2026', () => {
    expect([months.length, months[0], months.at(-1)]).toEqual([48, '2022-12', '2026-11']);
  });

  it.each(segments)('MRR and customers roll forward: $plan $region', ({ plan, region }) => {
    const mine = <T extends { plan: string; region: string }>(rows: T[]) =>
      rows.filter((r) => r.plan === plan && r.region === region);
    for (const rows of [mine(d.mrr), mine(d.customerCounts)]) {
      expect(rows.map((r) => r.month)).toEqual(months);
      rows.slice(1).forEach((r, i) => expect(r.opening).toBe(rows[i].closing));
    }
    for (const r of mine(d.mrr)) {
      expect(r.closing).toBe(r.opening + r.added + r.expansion - r.contraction - r.churned);
    }
    for (const r of mine(d.customerCounts)) {
      expect(r.closing).toBe(r.opening + r.added - r.lost);
    }
  });

  it('computes ARR, revenue and retention', () => {
    for (const month of months) {
      const rows = at(d.mrr, month);
      expect(metrics.arr(d, month)).toBe(12 * sum(rows, (r) => r.closing));
      expect(metrics.revenue(d, month)).toBe(sum(rows, (r) => r.closing + r.services));
    }
    expect(metrics.netRetention(d, months[10])).toBeNull();
    for (const month of months.slice(11)) {
      expect(metrics.grossRetention(d, month)!).toBeLessThan(1);
      expect(metrics.netRetention(d, month)!).toBeGreaterThan(metrics.grossRetention(d, month)!);
    }
  });

  it('matches net and gross retention recomputed from the MRR rows', () => {
    for (let end = 11; end < months.length; end++) {
      let net = 1;
      let gross = 1;
      for (const month of months.slice(end - 11, end + 1)) {
        const rows = at(d.mrr, month);
        const opening = sum(rows, (r) => r.opening);
        const lost = sum(rows, (r) => r.contraction + r.churned);
        net *= (opening - lost + sum(rows, (r) => r.expansion)) / opening;
        gross *= (opening - lost) / opening;
      }
      expect(metrics.netRetention(d, months[end])).toBeCloseTo(net, 10);
      expect(metrics.grossRetention(d, months[end])).toBeCloseTo(gross, 10);
    }
  });

  it('adds customer records up to the last month', () => {
    for (const { plan, region } of segments) {
      const records = d.customers.filter((c) => c.plan === plan && c.region === region);
      const last = <T extends { plan: string; region: string }>(rows: T[]) =>
        at(rows as (T & { month: string })[], '2026-11').find(
          (r) => r.plan === plan && r.region === region,
        )!;
      expect(records.length).toBe(last(d.customerCounts).closing);
      expect(sum(records, (c) => c.mrr)).toBe(last(d.mrr).closing);
    }
    expect(new Set(d.customers.map((c) => c.name)).size).toBe(d.customers.length);
  });

  it('matches won deals to new MRR and customers', () => {
    for (const month of months) {
      for (const { plan, region } of segments) {
        const won = d.deals.filter(
          (x) =>
            x.stage === 'won' &&
            x.closed!.startsWith(month) &&
            x.plan === plan &&
            x.region === region,
        );
        const row = at(d.mrr, month).find((r) => r.plan === plan && r.region === region)!;
        expect(sum(won, (x) => x.mrr)).toBe(row.added);
      }
    }
    for (const x of d.deals) {
      expect(x.closed === null).toBe(x.stage !== 'won' && x.stage !== 'lost');
      if (x.closed) expect(x.created <= x.closed).toBe(true);
    }
  });

  it('keeps payroll inside costs and derives margin and result', () => {
    for (const month of months) {
      const [c] = at(d.costs, month);
      const staff = at(d.headcount, month);
      const payroll = (name: string) =>
        sum(
          staff.filter((r) => r.department === name),
          (r) => r.headcount * r.costPerHead,
        );
      for (const line of ['support', 'sales', 'marketing', 'research', 'administration'] as const) {
        expect(c[line]).toBeGreaterThanOrEqual(payroll(line));
      }
      const total = c.hosting + c.support + c.sales + c.marketing + c.research + c.administration;
      const income = metrics.revenue(d, month);
      expect(metrics.totalCosts(d, month)).toBe(total);
      expect(metrics.grossMargin(d, [month])).toBeCloseTo(
        (income - c.hosting - c.support) / income,
      );
      expect(metrics.operatingResult(d, month)).toBe(income - total);
      const spend = sum(at(d.campaigns, month), (r) => r.spend);
      expect(spend + payroll('marketing')).toBe(c.marketing);
    }
  });

  it('rolls cash and receivables forward', () => {
    expect(d.cash.map((r) => r.month)).toEqual(months);
    d.cash.forEach((r, i) => {
      expect(r.closing).toBe(r.opening + r.moneyIn - r.moneyOut);
      expect(r.receivablesClosing).toBe(r.receivablesOpening + r.billed - r.collected);
      expect(r.moneyIn).toBe(r.collected);
      expect(r.moneyOut).toBe(metrics.totalCosts(d, r.month));
      if (i > 0) {
        expect(r.opening).toBe(d.cash[i - 1].closing);
        expect(r.receivablesOpening).toBe(d.cash[i - 1].receivablesClosing);
      }
    });
  });

  it('rolls the support backlog forward, never negative', () => {
    const previous = new Map<string, number>();
    for (const r of d.support) {
      const key = `${r.topic}/${r.priority}`;
      const before = previous.get(key);
      if (before !== undefined) expect(r.backlog).toBe(before + r.opened - r.resolved);
      expect(Math.min(r.backlog, r.resolved)).toBeGreaterThanOrEqual(0);
      previous.set(key, r.backlog);
    }
    expect(d.support.length).toBe(48 * 20);
  });

  it('keeps won customers and active accounts within bounds', () => {
    for (const month of months) {
      const counts = at(d.customerCounts, month);
      expect(sum(at(d.campaigns, month), (r) => r.wonCustomers)).toBeLessThanOrEqual(
        sum(counts, (r) => r.added),
      );
      expect(at(d.product, month)[0].activeAccounts).toBeLessThanOrEqual(
        sum(counts, (r) => r.closing),
      );
    }
  });
});

it('customer records agree with the support backlog and pipeline names', () => {
  const last = d.cash.at(-1)!.month;
  const backlog = d.support.reduce((n, r) => n + (r.month === last ? r.backlog : 0), 0);
  const tickets = d.customers.reduce((n, c) => n + c.health.openTickets, 0);
  expect(tickets).toBeLessThanOrEqual(backlog);
  const names = new Set(d.customers.map((c) => c.name));
  expect(d.deals.filter((d) => d.stage !== 'won' && names.has(d.company))).toEqual([]);
});

describe('lost customers', () => {
  it('agree with lost counts and churned revenue per month, plan and region', () => {
    const key = (r: { month: string; plan: string; region: string }) =>
      `${r.month}/${r.plan}/${r.region}`;
    const count = new Map<string, number>();
    const money = new Map<string, number>();
    for (const c of d.lostCustomers) {
      count.set(key(c), (count.get(key(c)) ?? 0) + 1);
      money.set(key(c), (money.get(key(c)) ?? 0) + c.mrr);
    }
    for (const row of d.customerCounts) expect(count.get(key(row)) ?? 0).toBe(row.lost);
    for (const row of d.mrr) expect(money.get(key(row)) ?? 0).toBe(row.churned);
  });
});
