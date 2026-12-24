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
