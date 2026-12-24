// What a layout may name: block types and data sources. Server only, sources read the data set.
import type { ReactNode } from 'react';
import { dataset } from '../data/index.ts';
import { answerSources } from '../metrics/answers.ts';
import { attention } from '../metrics/attention.ts';
import { headlines } from '../metrics/changes.ts';
import { arr, financialYear, months, revenue, runway } from '../metrics/index.ts';
import { revenueBy } from '../metrics/segments.ts';
import { summary } from '../metrics/summary.ts';
import { Attention, isAttentionData } from './blocks/Attention.tsx';
import { Breakdown, isBreakdownData } from './blocks/Breakdown.tsx';
import { Bars, isBarsData } from './blocks/Bars.tsx';
import { Figures, isFiguresData } from './blocks/Figures.tsx';
import { isListData, List } from './blocks/List.tsx';
import { isMonthsData, Months } from './blocks/Months.tsx';
import type { Selecting } from './blocks/pick.tsx';
import { isTrendData, Trend } from './blocks/Trend.tsx';
import { isYearsData, Years } from './blocks/Years.tsx';
import type { AttentionData, BreakdownData, FiguresData, TrendData, YearsData } from './types.ts';

/** Draws the data, or returns null when it has the wrong shape. */
export const blockTypes: Record<string, (data: unknown, select?: Selecting) => ReactNode> = {
  months: (data, select) => (isMonthsData(data) ? <Months {...data} select={select} /> : null),
  bars: (data, select) => (isBarsData(data) ? <Bars {...data} select={select} /> : null),
  list: (data) => (isListData(data) ? <List {...data} /> : null),
  figures: (data) => (isFiguresData(data) ? <Figures {...data} /> : null),
  trend: (data) => (isTrendData(data) ? <Trend {...data} /> : null),
  years: (data) => (isYearsData(data) ? <Years {...data} /> : null),
  breakdown: (data) => (isBreakdownData(data) ? <Breakdown {...data} /> : null),
  attention: (data) => (isAttentionData(data) ? <Attention {...data} /> : null),
};

const latest = () => months(dataset).at(-1)!;
/** The financial year the data ends in (December to November). */
const year = () => Number(latest().slice(0, 4)) + (latest().endsWith('-12') ? 1 : 0);

const breakdown = (key: 'plan' | 'region'): BreakdownData => ({
  current: `FY${year()}`,
  previous: `FY${year() - 1}`,
  segments: revenueBy(dataset, key, year()),
});

/** `pick` is the value picked on the screen; a source that does not narrow ignores it. */
export const sources: Record<string, (pick?: string) => unknown> = {
  ...Object.fromEntries(
    Object.entries(answerSources).map(([name, source]) => [
      name,
      (pick?: string) => source(dataset, pick),
    ]),
  ),
  headlines: (): FiguresData => ({ figures: headlines(dataset, latest()) }),
  'arr-history': (): TrendData => ({
    points: months(dataset).map((month) => ({ month, value: arr(dataset, month) })),
    events: dataset.events,
  }),
  'revenue-by-year': (): YearsData => ({
    years: [3, 2, 1, 0].map((back) => ({
      label: `FY${year() - back}`,
      values: financialYear(dataset, year() - back).map((m) => revenue(dataset, m)),
    })),
  }),
  'revenue-by-plan': () => breakdown('plan'),
  'revenue-by-region': () => breakdown('region'),
  attention: (): AttentionData => ({ items: attention(dataset, latest()) }),
};

/** The page heading: the month shown and one sentence about it. */
export function headline() {
  const month = latest();
  return { month, sentence: summary(headlines(dataset, month), runway(dataset, month)) };
}
