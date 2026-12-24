import { describe, expect, it } from 'vitest';
import { blockTypes, sources } from '../dashboard/registry.tsx';
import { BLOCK_SIZES } from '../dashboard/types.ts';
import { followUps, pickIds, prepared, screens, sentence } from './index.ts';
import { questions } from '../questions/index.ts';

/** The dashboard's sources, as laid out in src/app/page.tsx. */
const DASHBOARD = [
  'headlines',
  'arr-history',
  'attention',
  'revenue-by-year',
  'revenue-by-plan',
  'revenue-by-region',
];
const used = (id: string) => screens.find((s) => s.id === id)!.blocks.map((b) => b.source);

describe('answer screens', () => {
  it('has one layout per prepared question, no two the same', () => {
    expect(screens.map((s) => s.id).sort()).toEqual(prepared.map((q) => q.id).sort());
    expect(prepared).toHaveLength(10);
    expect(prepared[0].text).toBe('Why did more customers leave in spring 2025?');
    expect(new Set(screens.map((s) => JSON.stringify(s.blocks))).size).toBe(10);
  });

  it('uses 3 to 5 blocks of known types, sources and sizes', () => {
    // months, bars and list are drawn by components registered with the screens.
    const types = [...Object.keys(blockTypes), 'months', 'bars', 'list'];
    for (const { id, blocks } of screens) {
      expect(blocks.length, id).toBeGreaterThanOrEqual(3);
      expect(blocks.length, id).toBeLessThanOrEqual(5);
      expect(blocks.filter((b) => b.selects).length, id).toBeLessThanOrEqual(1);
      for (const block of blocks) {
        expect(types).toContain(block.type);
        expect(BLOCK_SIZES).toContain(block.size);
        expect(Object.hasOwn(sources, block.source), block.source).toBe(true);
      }
    }
  });

  it('keeps a dashboard block on every screen and shares one with each follow-up', () => {
    for (const { id } of screens) {
      expect(
        used(id).some((s) => DASHBOARD.includes(s)),
        id,
      ).toBe(true);
      expect(followUps[id].length, id).toBeGreaterThanOrEqual(2);
      expect(followUps[id].length, id).toBeLessThanOrEqual(3);
      for (const next of followUps[id]) {
        expect(next).not.toBe(id);
        expect(
          used(next).some((s) => used(id).includes(s)),
          `${id} to ${next}`,
        ).toBe(true);
      }
    }
    expect(followUps['support-9']).toContain('management-4');
    expect(followUps['management-4']).toContain('management-6');
  });

  it('computes one sentence for every screen', () => {
    for (const { id } of screens) expect(sentence(id), id).not.toMatch(/undefined|NaN/);
    expect(sentence('support-9')).toBe(
      'Customers lost went from 24 to 40 in the three months after the March 2025 outage, when uptime was 99.41% and satisfaction 3.8 out of 5. August 2025 lost fewer customers (8) but more monthly recurring revenue (£35k).',
    );
  });

  it('lists the values that can be picked', () => {
    expect(pickIds('support-9')).toContain('2025-04');
    expect(pickIds('management-7')).toContain('dach');
    expect(pickIds('management-6')).toEqual([]);
  });
});

it('uses plain words: no question, title or sentence says "churn"', () => {
  const read = [
    ...questions.map((q) => q.text),
    ...prepared.flatMap(({ id }) => [
      sentence(id),
      ...screens.find((s) => s.id === id)!.blocks.map((b) => b.title),
    ]),
  ];
  for (const text of read) expect(text).not.toMatch(/churn/i);
});
