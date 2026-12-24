// A dashboard is data: a list of blocks, drawn by one renderer from the registry.

export const BLOCK_SIZES = ['small', 'medium', 'large', 'full'] as const;

export type BlockSize = (typeof BLOCK_SIZES)[number];

export interface Block {
  type: string;
  title: string;
  /** Name of a registered data source. */
  source: string;
  size: BlockSize;
}

export type Layout = Block[];

/** What the `metric` block draws. */
export interface MetricData {
  value: number;
  format: 'money' | 'count' | 'percent';
  /** e.g. 'November 2026'. */
  period: string;
}
