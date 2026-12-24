import { ticks } from './scale.ts';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Dashboard } from './Dashboard.tsx';
import type { FiguresData } from './types.ts';

const data: FiguresData = {
  figures: [
    {
      id: 'customers',
      label: 'Customers',
      format: 'count',
      value: 1234,
      changes: [{ against: 'last year', text: '+2.0%', tone: 'good' }],
      history: [1200, 1234],
    },
  ],
};
const sources = {
  good: () => data,
  wrong: () => ({ value: 'many' }),
  broken: () => {
    throw new Error('secret detail');
  },
};
const good = { type: 'figures', title: 'Good', source: 'good', size: 'small' };
const draw = (layout: unknown) =>
  renderToStaticMarkup(<Dashboard layout={layout} sources={sources} />);

describe('Dashboard', () => {
  it('draws a registered block', () => {
    const html = draw([good]);
    expect(html).toContain('Good');
    expect(html).toContain('1,234');
    expect(html).toContain('+2.0%');
    expect(html).toContain('data-size="small"');
  });

  it.each([
    ['unknown type', { ...good, type: 'chart' }],
    ['inherited type', { ...good, type: 'toString' }],
    ['unknown source', { ...good, source: 'nope' }],
    ['inherited source', { ...good, source: 'constructor' }],
    ['unknown size', { ...good, size: 'huge' }],
    ['wrong source shape', { ...good, source: 'wrong' }],
    ['throwing source', { ...good, source: 'broken' }],
    ['missing title', { type: 'figures', source: 'good', size: 'small' }],
    ['null block', null],
    ['string block', 'figures'],
  ])('shows a fallback for %s and draws the rest', (_name, block) => {
    const html = draw([block, good]);
    expect(html.match(/not available/g)).toHaveLength(1);
    expect(html).toContain('1,234');
    expect(html).not.toContain('secret detail');
  });

  it('shows a fallback for a layout that is not a list', () => {
    expect(draw({})).toContain('not available');
  });
});

describe('answer blocks', () => {
  const sources = {
    m: (pick?: string) => ({
      unit: 'count',
      months: ['2025-04', '2025-05'],
      series: [{ name: 'Lost', values: [3, pick ? 9 : 5] }],
      marks: [],
    }),
    b: () => ({ unit: 'money', items: [{ id: 'eu', label: 'Europe', value: 1000 }] }),
    l: (pick?: string) => ({ columns: ['Name'], rows: [[pick ?? 'all']] }),
  };
  const layout = [
    { type: 'months', title: 'M', source: 'm', size: 'medium', selects: true },
    { type: 'bars', title: 'B', source: 'b', size: 'medium' },
    { type: 'list', title: 'L', source: 'l', size: 'full' },
  ];
  const href = (id?: string) => (id ? `/q/${id}` : '/q');

  it('names exact values, links only the selecting block and can undo a pick', () => {
    const html = renderToStaticMarkup(
      <Dashboard layout={layout} sources={sources} select={{ href }} />,
    );
    expect(html).toContain('aria-label="April 2025, Lost 3"');
    expect(html).toContain('href="/q/2025-05"');
    expect(html).toContain('title="Europe: £');
    expect(html.match(/<a /g)).toHaveLength(2);
    const picked = renderToStaticMarkup(
      <Dashboard layout={layout} sources={sources} select={{ href, picked: '2025-04' }} />,
    );
    expect(picked).toContain('Show all');
    expect(picked).toContain('<td>2025-04</td>');
    expect(picked).not.toContain('not available');
  });
});

it('labels a chart of counts with whole numbers, never money', () => {
  const data = {
    unit: 'count',
    months: ['2025-01', '2025-02'],
    series: [{ name: 'Lost customers', values: [3, 10] }],
    marks: [],
  };
  const html = renderToStaticMarkup(
    <Dashboard
      layout={[{ type: 'months', title: 'T', source: 's', size: 'full' }]}
      sources={{ s: () => data }}
    />,
  );
  expect(html).not.toContain('£');
  expect(ticks(10, 4, true)).toEqual([0, 5, 10]);
  expect(ticks(2, 4, true)).toEqual([0, 1, 2]);
});
