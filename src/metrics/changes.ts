// The six headline figures of a month, each against last month and the same month last year.
import type { Dataset, Month } from '../data/types.ts';
import { formatChange, type Format } from './format.ts';
import {
  arr,
  customerCount,
  months,
  netRetention,
  operatingResult,
  revenue,
  runway,
} from './index.ts';

export interface Change {
  against: 'last month' | 'last year';
  text: string;
  /** More is better for every headline figure. */
  tone: 'good' | 'bad' | 'flat';
}

export interface Figure {
  id: 'arr' | 'revenue' | 'retention' | 'result' | 'cash' | 'customers';
  label: string;
  format: Format;
  value: number;
  changes: Change[];
  /** The last twelve months, oldest first. */
  history: number[];
  note?: string;
}

const definitions = [
  ['arr', 'Annual recurring revenue', 'money', 'ratio', arr],
  ['revenue', 'Revenue', 'money', 'ratio', revenue],
  ['retention', 'Net revenue retention', 'percent', 'points', netRetention],
  ['result', 'Operating result', 'money', 'money', operatingResult],
  ['cash', 'Cash', 'money', 'ratio', (d: Dataset, m: Month) => cash(d, m)],
  ['customers', 'Customers', 'count', 'ratio', customerCount],
] as const;

const cash = (d: Dataset, month: Month) => d.cash.find((row) => row.month === month)!.closing;

export function change(
  now: number,
  before: number,
  unit: 'ratio' | 'points' | 'money',
  against: Change['against'],
): Change {
  const difference = unit === 'ratio' ? (now - before) / Math.abs(before) : now - before;
  const text = formatChange(difference, unit);
  const tone = !/^[+\u2212]/.test(text) ? 'flat' : difference > 0 ? 'good' : 'bad';
  return { against, text, tone };
}

/** Beyond this a month count says nothing more, so it is given in words. */
const LONG_RUNWAY = 60;

export const isLongRunway = (months: number) => months > LONG_RUNWAY;

export function runwayNote(months: number | null) {
  if (months === null) return 'Not falling on a 3-month view';
  if (isLongRunway(months)) return 'More than 5 years of cash';
  return `${Math.floor(months)} months of runway`;
}

export function headlines(d: Dataset, month: Month): Figure[] {
  const all = months(d);
  const at = all.indexOf(month);
  return definitions.map(([id, label, format, unit, measure]) => {
    const read = (m: Month | undefined) => (m ? measure(d, m) : null);
    const value = read(month)!;
    const changes = (
      [
        ['last month', read(all[at - 1])],
        ['last year', read(all[at - 12])],
      ] as const
    ).flatMap(([against, before]) =>
      before === null ? [] : [change(value, before, unit, against)],
    );
    const history = all.slice(Math.max(0, at - 11), at + 1).flatMap((m) => read(m) ?? []);
    const note = id === 'cash' ? runwayNote(runway(d, month)) : undefined;
    return { id, label, format, value, changes, history, note };
  });
}
