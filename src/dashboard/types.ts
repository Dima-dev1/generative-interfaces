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
}

export type Layout = Block[];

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
