// What needs attention, derived only from the data given.
import type { Dataset, Month } from '../data/types.ts';
import { headlines } from './changes.ts';
import { format, formatChange } from './format.ts';
import { netRetention, runway } from './index.ts';
import { revenueBy } from './segments.ts';

export interface Attention {
  title: string;
  detail: string;
  accounts?: { name: string; value: string }[];
}

const RENEWAL_DAYS = 90;
const RUNWAY_MONTHS = 18;

/** The last day of the month, moved on by `days`, as 'YYYY-MM-DD'. */
function afterMonth(month: Month, days: number) {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number, days)).toISOString().slice(0, 10);
}

export function attention(d: Dataset, month: Month): Attention[] {
  const items: Attention[] = [];

  const renewing = d.customers
    .filter(
      (c) =>
        c.health.status === 'at-risk' &&
        c.renewalDate > afterMonth(month, 0) &&
        c.renewalDate <= afterMonth(month, RENEWAL_DAYS),
    )
    .sort((a, b) => b.mrr - a.mrr);
  if (renewing.length) {
    const total = 12 * renewing.reduce((sum, c) => sum + c.mrr, 0);
    const noun = renewing.length === 1 ? 'customer renews' : 'customers renew';
    items.push({
      title: `${renewing.length} at-risk ${noun} within ${RENEWAL_DAYS} days`,
      detail: `${format(total, 'money')} of ARR. Largest:`,
      accounts: renewing
        .slice(0, 5)
        .map((c) => ({ name: c.name, value: format(12 * c.mrr, 'money') })),
    });
  }

  for (const figure of headlines(d, month)) {
    const year = figure.changes.find((c) => c.against === 'last year');
    if (year?.tone === 'bad') {
      items.push({
        title: `${figure.label} is worse than a year ago`,
        detail: `${format(figure.value, figure.format)}, ${year.text} on the same month last year.`,
      });
    }
  }

  const retention = netRetention(d, month);
  if (retention !== null && retention < 1) {
    items.push({
      title: 'Net revenue retention is below 100%',
      detail: `${format(retention, 'percent')}: existing customers pay less than a year ago.`,
    });
  }

  const left = runway(d, month);
  if (left !== null && left < RUNWAY_MONTHS) {
    items.push({
      title: `Cash runway is below ${RUNWAY_MONTHS} months`,
      detail: `${Math.floor(left)} months at the current rate.`,
    });
  }

  const year = Number(month.slice(0, 4)) + (month.endsWith('-12') ? 1 : 0);
  for (const key of ['plan', 'region'] as const) {
    for (const s of revenueBy(d, key, year)) {
      if (s.current < s.previous) {
        items.push({
          title: `${s.name} revenue fell`,
          detail: `${format(s.current, 'money')} in FY${year}, ${formatChange((s.current - s.previous) / s.previous, 'ratio')} on FY${year - 1}.`,
        });
      }
    }
  }
  return items;
}
