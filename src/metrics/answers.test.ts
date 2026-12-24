import { describe, expect, it } from 'vitest';
import { dataset } from '../data/index.ts';
import { sources } from '../dashboard/registry.tsx';
import type { BarsData, ListData, MonthsData } from '../dashboard/types.ts';
import { answerSources } from './answers.ts';
import { formatUnit } from './format.ts';

const read = <T>(name: string, pick?: string) => sources[name](pick) as T;

describe('answer sources', () => {
  it('give finite numbers and full rows, and ignore an unknown pick', () => {
    for (const name of Object.keys(answerSources)) {
      const data = read<Partial<MonthsData & BarsData & ListData>>(name);
      const values = [
        ...(data.series?.flatMap((s) => s.values) ?? []),
        ...(data.items?.flatMap((i) => [i.value, i.previous ?? 0]) ?? []),
      ];
      expect(values.every(Number.isFinite), name).toBe(true);
      expect(values.length + (data.rows?.length ?? 0), name).toBeGreaterThan(0);
      for (const series of data.series ?? []) {
        expect(series.values).toHaveLength(data.months!.length);
      }
      expect(read(name, 'nonsense'), name).toEqual(data);
    }
  });

  it('narrow to the picked month, region, line, topic and channel', () => {
    expect(read<ListData>('who-left', '2025-05').rows).toHaveLength(14);
    expect(read<ListData>('who-left').note).toBe(
      '10 largest of 40 customers lost in April 2025 to June 2025.',
    );
    expect(read<ListData>('largest-losses', '2025-08').note).toContain('August 2025');
    expect(read<MonthsData>('arr-by-region', 'dach').series.map((s) => s.name)).toEqual(['DACH']);
    expect(read<ListData>('open-deals', 'na').rows.every((r) => r[2] === 'North America')).toBe(
      true,
    );
    for (const [name, pick] of [
      ['costs-by-month', 'hosting'],
      ['tickets-by-month', 'billing'],
      ['resolution-time', 'billing'],
      ['satisfaction', 'billing'],
      ['spend-by-month', 'events'],
      ['leads-by-month', 'events'],
      ['customers-by-plan', 'dach'],
      ['pipeline-by-stage', 'dach'],
      ['pipeline-by-plan', 'dach'],
    ]) {
      expect(read(name, pick), name).not.toEqual(read(name));
    }
  });

  it('agree with the data set', () => {
    const lost = read<MonthsData>('customers-lost').series[0].values;
    expect(lost.reduce((a, b) => a + b)).toBe(dataset.lostCustomers.length);
  });

  it('writes values in their unit', () => {
    expect(formatUnit(0.9995, 'percent')).toBe('99.95%');
    expect(formatUnit(4.26, 'score')).toBe('4.26');
    expect(formatUnit(1.25, 'days')).toBe('1.3 days');
  });
});
