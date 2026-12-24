// Short British number formats with a true minus sign.
import type { Unit } from '../dashboard/types.ts';
export type Format = 'money' | 'count' | 'percent';

const MINUS = '\u2212';
const oneDecimal = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });
const fixed = new Intl.NumberFormat('en-GB', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const whole = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });

function money(size: number) {
  // From £999,500 thousands would round to £1,000k.
  if (size >= 999_500) return `£${fixed.format(size / 1e6)}m`;
  if (size >= 1e3) return `£${whole.format(size / 1e3)}k`;
  return `£${whole.format(size)}`;
}

export function format(value: number, kind: Format) {
  const size = Math.abs(value);
  const text =
    kind === 'money'
      ? money(size)
      : kind === 'count'
        ? whole.format(size)
        : `${oneDecimal.format(size * 100)}%`;
  return value < 0 && /[1-9]/.test(text) ? `${MINUS}${text}` : text;
}

/** Money on a chart axis, where round millions stay whole. */
export const formatTick = (value: number) =>
  value >= 1e6 ? `£${oneDecimal.format(value / 1e6)}m` : format(value, 'money');

/** A difference with its sign. `unit` 'ratio' is a relative change, 'points' a gap between rates. */
export function formatChange(value: number, unit: 'ratio' | 'points' | 'money') {
  const text =
    unit === 'money'
      ? money(Math.abs(value))
      : `${fixed.format(Math.abs(value) * 100)}${unit === 'ratio' ? '%' : ' pts'}`;
  if (!/[1-9]/.test(text)) return text;
  return `${value < 0 ? MINUS : '+'}${text}`;
}

const monthFormat = (month: 'long' | 'short') =>
  new Intl.DateTimeFormat('en-GB', { month, year: 'numeric', timeZone: 'UTC' });
const long = monthFormat('long');
const short = monthFormat('short');

export const monthName = (month: string) => long.format(new Date(`${month}-01`));
export const shortMonth = (month: string) => short.format(new Date(`${month}-01`));

const precise = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 });

/** A chart value in its unit. Percents keep two decimals, so that uptime does not round to 100%. */
export function formatUnit(value: number, unit: Unit) {
  if (unit === 'money' || unit === 'count') return format(value, unit);
  if (unit === 'percent') return `${precise.format(value * 100)}%`;
  return unit === 'score' ? precise.format(value) : `${oneDecimal.format(value)} days`;
}
