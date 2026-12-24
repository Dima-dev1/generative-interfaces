import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { dataset } from '../data/index.ts';
import type { Customer } from '../data/types.ts';
import { placeEvents } from '../dashboard/blocks/Trend.tsx';
import { blockTypes, sources } from '../dashboard/registry.tsx';
import type { TrendData } from '../dashboard/types.ts';
import { attention } from './attention.ts';
import { change, headlines } from './changes.ts';
import { format } from './format.ts';

const customer = (name: string, mrr: number, renewalDate: string, status = 'at-risk') =>
  ({ name, mrr, renewalDate, health: { status } }) as Customer;

describe('measures', () => {
  it('writes short numbers with a true minus sign', () => {
    expect(format(56_200_000, 'money')).toBe('£56.2m');
    expect(format(-300_000, 'money')).toBe('\u2212£0.3m');
    expect(change(118.4, 100, 'ratio', 'last year')).toMatchObject({
      text: '+18.4%',
      tone: 'good',
    });
    expect(change(0.98, 1, 'points', 'last year')).toMatchObject({
      text: '\u22122.0 pts',
      tone: 'bad',
    });
    expect(change(-200_000, -500_000, 'money', 'last month').text).toBe('+£0.3m');
  });

  it('compares six figures with last month and last year', () => {
    const figures = headlines(dataset, '2026-11');
    expect(figures).toHaveLength(6);
    for (const figure of figures) {
      expect(figure.changes.map((c) => c.against)).toEqual(['last month', 'last year']);
      expect(figure.history).toHaveLength(12);
    }
  });

  it('lists only at-risk customers renewing within 90 days, largest first', () => {
    const customers = [
      customer('Small', 100, '2026-12-01'),
      customer('Large', 900, '2027-02-28'),
      customer('Late', 500, '2027-03-01'),
      customer('Fine', 500, '2027-01-01', 'good'),
    ];
    const [first] = attention({ ...dataset, customers }, '2026-11');
    expect(first.title).toBe('2 at-risk customers renew within 90 days');
    expect(first.accounts?.map((a) => a.name)).toEqual(['Large', 'Small']);
  });

  it('reports falling revenue, low retention and short runway only when they apply', () => {
    const data = {
      ...dataset,
      customers: [],
      mrr: dataset.mrr.map((row) =>
        row.month >= '2025-12'
          ? { ...row, closing: row.closing / 2, churned: row.opening / 10 }
          : row,
      ),
      cash: dataset.cash.map((row, i) => ({ ...row, closing: 100, moneyIn: 0, moneyOut: i })),
    };
    const titles = attention(data, '2026-11').map((item) => item.title);
    expect(titles).toContain('Net revenue retention is below 100%');
    expect(titles).toContain('Cash runway is below 18 months');
    expect(titles).toContain('Team revenue fell');
    expect(attention({ ...dataset, customers: [] }, '2026-11').map((i) => i.title)).not.toContain(
      'Cash runway is below 18 months',
    );
  });

  it('keeps event labels out of each other and of later markers', () => {
    const data = sources['arr-history']() as TrendData;
    const events = placeEvents(data);
    expect(data.points).toHaveLength(48);
    expect(events).toHaveLength(5);
    for (const [i, event] of events.entries()) {
      const end = event.x + (700 * (event.title.length + 1)) / 520;
      for (const later of events.slice(i + 1)) {
        if (later.x < end) expect(event.row).toBeGreaterThan(later.row);
      }
    }
  });

  it('reports a figure that is worse than a year ago', () => {
    const mrr = dataset.mrr.map((r) => (r.month === '2026-11' ? { ...r, closing: 0 } : r));
    expect(attention({ ...dataset, mrr }, '2026-11').map((i) => i.title)).toContain(
      'Annual recurring revenue is worse than a year ago',
    );
  });

  it('draws chart values as text', () => {
    const draw = (type: string, source: string) =>
      renderToStaticMarkup(blockTypes[type](sources[source]()));
    const trend = draw('trend', 'arr-history');
    expect(trend).toContain('All monthly values');
    expect(trend.match(/<tr/g)).toHaveLength(49);
    expect(trend).toContain('Large customer lost');
    const years = draw('years', 'revenue-by-year');
    expect(years).toContain('FY2026 total');
    expect(years.match(/<tr/g)).toHaveLength(13);
    const plans = draw('breakdown', 'revenue-by-plan');
    expect(plans.match(/£/g)!.length).toBeGreaterThanOrEqual(6);
    expect(renderToStaticMarkup(blockTypes.attention({ items: [] }))).toContain(
      'Nothing needs attention',
    );
  });
});
