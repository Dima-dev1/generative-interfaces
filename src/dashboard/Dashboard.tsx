import * as React from 'react';
import type { Selecting } from './blocks/pick.tsx';
import styles from './dashboard.module.css';
import { blockTypes, sources as registeredSources } from './registry.tsx';
import { BLOCK_SIZES, type BlockSize } from './types.ts';

interface Props {
  /** Unchecked: a layout is data and may be wrong. */
  layout: unknown;
  sources?: Record<string, (pick?: string) => unknown>;
  /** The picked value and the addresses of the narrowed screens. */
  select?: Selecting;
}

// Only the React that Next's router ships has it; elsewhere blocks are drawn without movement.
const { ViewTransition } = React as unknown as {
  ViewTransition?: React.ComponentType<{ name: string; children: React.ReactNode }>;
};

function drawBlock(
  block: unknown,
  sources: Record<string, (pick?: string) => unknown>,
  select: Selecting | undefined,
  key: number,
) {
  const { type, title, source, size, selects } = (block ?? {}) as Record<string, unknown>;
  const knownSize = BLOCK_SIZES.includes(size as BlockSize) ? (size as BlockSize) : undefined;
  let content: React.ReactNode = null;
  try {
    if (
      knownSize &&
      typeof title === 'string' &&
      typeof type === 'string' &&
      Object.hasOwn(blockTypes, type) &&
      typeof source === 'string' &&
      Object.hasOwn(sources, source)
    ) {
      content = blockTypes[type](
        sources[source](select?.picked),
        selects === true ? select : undefined,
      );
    }
  } catch (error) {
    console.error(`Block ${key} could not be drawn`, error);
  }
  const section = (
    <section
      key={key}
      className={styles.block}
      data-size={knownSize ?? 'small'}
      data-type={content ? String(type) : undefined}
    >
      {typeof title === 'string' && <h2 className={styles.title}>{title}</h2>}
      {content ?? <p className={styles.note}>This block is not available.</p>}
    </section>
  );
  // The same source on the next screen keeps its name, so the block travels there.
  return ViewTransition && content ? (
    <ViewTransition key={String(source)} name={`block-${String(source)}`}>
      {section}
    </ViewTransition>
  ) : (
    section
  );
}

export function Dashboard({ layout, sources = registeredSources, select }: Props) {
  const blocks: unknown[] = Array.isArray(layout) ? layout : [null];
  return (
    <div className={styles.grid}>
      {blocks.map((block, index) => drawBlock(block, sources, select, index))}
    </div>
  );
}
