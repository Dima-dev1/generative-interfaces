// What a layout may name: block types and data sources. Server only, sources read the data set.
import type { ReactNode } from 'react';
import { dataset } from '../data/index.ts';
import { arr, months } from '../metrics/index.ts';
import { isMetricData, Metric } from './Metric.tsx';
import type { MetricData } from './types.ts';

/** Draws the data, or returns null when it has the wrong shape. */
export const blockTypes: Record<string, (data: unknown) => ReactNode> = {
  metric: (data) => (isMetricData(data) ? <Metric {...data} /> : null),
};

const monthName = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export const sources: Record<string, () => unknown> = {
  'arr-current': (): MetricData => {
    const month = months(dataset).at(-1)!;
    return {
      value: arr(dataset, month),
      format: 'money',
      period: monthName.format(new Date(`${month}-01`)),
    };
  },
};
