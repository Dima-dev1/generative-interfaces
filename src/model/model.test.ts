import { describe, expect, it } from 'vitest';
import { dataset } from '../data/index.ts';
import { money } from './money.ts';
import { simulateStock } from './stock.ts';

const { company } = dataset;

describe('stock model', () => {
  it('runs nothing out with the port open, whatever the choice', () => {
    for (const choice of ['wait', 'colombian', 'fewer'] as const) {
      const open = simulateStock(company, 0, choice);
      expect([open.beansOutDay, open.warehouseOutDay, open.firstCafeDay]).toEqual([
        null,
        null,
        null,
      ]);
      expect(open.shipsWaiting).toBe(0);
    }
  });

  it('empties beans, then warehouse, then cafés under a long closure', () => {
    const closed = simulateStock(company, 90);
    expect(closed.beansOutDay!).toBeLessThan(closed.warehouseOutDay!);
    expect(closed.warehouseOutDay!).toBeLessThan(closed.firstCafeDay!);
    expect(closed.firstCafeDay!).toBeGreaterThan(25);
    expect(closed.firstCafeDay!).toBeLessThan(55);
    expect(new Set(closed.cafes.map((c) => c.day)).size).toBeGreaterThan(2);
    expect(closed.shipsWaiting).toBeGreaterThan(3);
  });

  it('never makes things better by closing longer', () => {
    const first = Array.from(
      { length: 91 },
      (_, n) => simulateStock(company, n).firstCafeDay ?? Infinity,
    );
    expect(first).toEqual([...first].sort((a, b) => b - a));
  });

  it('keeps cafés supplied with Colombian beans, at a price', () => {
    const result = simulateStock(company, 60, 'colombian');
    expect(result.firstCafeDay).toBeNull();
    expect(result.extraPerWeek).toBeGreaterThan(0);
  });
});

describe('money', () => {
  it('shows one decimal for millions and thousands under a million', () => {
    expect([2_000_000, 210_000, 999_700, 350, -1500].map(money)).toEqual([
      '£2.0m',
      '£210k',
      '£1.0m',
      '£350',
      '−£2k',
    ]);
  });
});
