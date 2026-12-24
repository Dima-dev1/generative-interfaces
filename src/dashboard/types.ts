// A dashboard is data: a list of blocks, drawn by one renderer from the registry.
import type { Attention } from '../metrics/attention.ts';
import type { Figure } from '../metrics/changes.ts';
import type { Segment } from '../metrics/segments.ts';

export const BLOCK_SIZES = ['small', 'medium', 'large', 'full', 'third', 'two-thirds'] as const;

export type BlockSize = (typeof BLOCK_SIZES)[number];

export interface Block {
  type: string;
  title: string;
  /** Name of a registered data source. */
  source: string;
  size: BlockSize;
  /** Its marks can be picked; the picked value is handed to every source on the screen. */
  selects?: boolean;
}

export type Layout = Block[];

/** An answer screen: plain data, so it can later be produced outside the code. */
export interface Screen {
  id: string;
  blocks: Layout;
}

/** What each block type draws. */
export interface FiguresData {
  figures: Figure[];
}

export interface TrendData {
  points: { month: string; value: number }[];
  events: { month: string; title: string }[];
}

export interface YearsData {
  /** Oldest first; `values` run December to November. */
  years: { label: string; values: number[] }[];
}

export interface BreakdownData {
  current: string;
  previous: string;
  segments: Segment[];
}

export interface AttentionData {
  items: Attention[];
}

export type Unit = 'money' | 'count' | 'percent' | 'score' | 'days';

/** A value per month, one or more series. */
export interface MonthsData {
  unit: Unit;
  months: string[];
  series: { name: string; values: number[] }[];
  /** Months called out on the chart, with the reason. */
  marks: { month: string; title: string }[];
}

/** Named values, drawn as bars in the order given. */
export interface BarsData {
  unit: Unit;
  /** `id` is what picking the bar hands to the sources; `previous` draws a comparison. */
  items: { id: string; label: string; value: number; previous?: number }[];
  current?: string;
  previous?: string;
}

/** A short table. */
export interface ListData {
  columns: string[];
  rows: string[][];
  /** One line under the title, such as what the rows were narrowed to. */
  note?: string;
}
