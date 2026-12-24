import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { serialize, simulate } from '../../scripts/simulate.ts';
import { dataset } from './index.ts';

const { company, months, daily } = dataset;
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

describe('data', () => {
  it('is what the generator writes, the same every time', () => {
    const folder = new URL('./generated/', import.meta.url);
    const files = serialize(simulate());
    expect(serialize(simulate())).toEqual(files);
    expect(readdirSync(folder).sort()).toEqual(Object.keys(files).sort());
    for (const [file, text] of Object.entries(files)) {
      expect(readFileSync(new URL(file, folder), 'utf8') === text, file).toBe(true);
    }
  });

  it('accounts for every kilo bought', () => {
    const stock = sum(Object.values(company.stock.greenKg));
    expect(sum(months.map((m) => m.boughtKg))).toBe(
      sum(months.map((m) => m.roastedKg + m.lostKg)) + stock,
    );
    expect(months.every((m) => m.boughtKg > 0)).toBe(true);
  });

  it('adds up café sales to the total for the last year', () => {
    expect(months).toHaveLength(48);
    expect(months.at(-1)!.month).toBe('2026-11');
    expect(Object.keys(daily.cupsByCafe)).toEqual(company.cafes.map((c) => c.id));
    const lists = Object.values(daily.cupsByCafe);
    expect(lists.every((list) => list.length === 365)).toBe(true);
    expect(sum(lists.map((list) => sum(list) * company.cupPrice))).toBe(
      sum(months.slice(-12).map((m) => m.cafeSales)),
    );
  });

  it('is the size the company says it is', () => {
    expect(company.farms).toHaveLength(14);
    expect(company.cafes).toHaveLength(24);
    expect(new Set(company.cafes.map((c) => c.city)).size).toBe(9);
    expect(company.warehouses).toHaveLength(2);
    const year = months.slice(-12);
    expect(sum(year.map((m) => m.cafeSales)) / 1e6).toBeCloseTo(14.5, 0);
    expect(sum(year.map((m) => m.wholesaleSales)) / 1e6).toBeCloseTo(7, 0);
    expect(sum(year.map((m) => m.bagSales)) / 1e6).toBeCloseTo(2.5, 0);
  });

  it('splits the cup into parts that make its price', () => {
    expect(sum(company.cup.map((part) => part.pence))).toBe(company.cupPrice * 100);
  });

  it('gives everyone but the head one manager, leading up to the head', () => {
    const byId = new Map(company.people.map((p) => [p.id, p]));
    expect(byId.size).toBe(company.people.length);
    expect(company.people.filter((p) => p.managerId === null)).toHaveLength(1);
    for (const person of company.people) {
      const seen = new Set<string>();
      let next = person;
      while (next.managerId !== null) {
        expect(seen.has(next.id)).toBe(false);
        seen.add(next.id);
        next = byId.get(next.managerId)!;
      }
    }
    expect(company.cafes.every((c) => byId.has(c.managerId))).toBe(true);
  });

  it('has blends and shares that add up', () => {
    for (const product of company.products) {
      expect(sum(Object.values(product.blend))).toBeCloseTo(1);
    }
    expect(sum(company.products.map((p) => p.share))).toBeCloseTo(1);
  });
});

describe('the old company', () => {
  it('is named in no file', () => {
    const root = new URL('../../', import.meta.url);
    const old = new RegExp(['nor', 'vane'].join(''), 'i');
    const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], {
      cwd: root,
      encoding: 'utf8',
    })
      .split('\n')
      .filter((file) => file && existsSync(new URL(file, root)));
    expect(files.filter((file) => old.test(readFileSync(new URL(file, root), 'utf8')))).toEqual([]);
  });
});
