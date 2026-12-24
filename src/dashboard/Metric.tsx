import styles from './dashboard.module.css';
import type { MetricData } from './types.ts';

const formats: Record<MetricData['format'], Intl.NumberFormat> = {
  money: new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    notation: 'compact',
    maximumFractionDigits: 1,
  }),
  count: new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }),
  percent: new Intl.NumberFormat('en-GB', { style: 'percent', maximumFractionDigits: 1 }),
};

export function isMetricData(data: unknown): data is MetricData {
  if (typeof data !== 'object' || data === null) return false;
  const { value, format, period } = data as Record<string, unknown>;
  return (
    Number.isFinite(value) &&
    typeof format === 'string' &&
    Object.hasOwn(formats, format) &&
    typeof period === 'string'
  );
}

export function Metric({ value, format, period }: MetricData) {
  return (
    <>
      <p className={styles.value}>{formats[format].format(value)}</p>
      <p className={styles.note}>{period}</p>
    </>
  );
}
