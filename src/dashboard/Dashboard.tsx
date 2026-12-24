import type { ReactNode } from 'react';
import styles from './dashboard.module.css';
import { blockTypes, sources as registeredSources } from './registry.tsx';
import { BLOCK_SIZES, type BlockSize } from './types.ts';

interface Props {
  /** Unchecked: a layout is data and may be wrong. */
  layout: unknown;
  sources?: Record<string, () => unknown>;
}

function drawBlock(block: unknown, sources: Record<string, () => unknown>, key: number) {
  const { type, title, source, size } = (block ?? {}) as Record<string, unknown>;
  const knownSize = BLOCK_SIZES.includes(size as BlockSize) ? (size as BlockSize) : undefined;
  let content: ReactNode = null;
  try {
    if (
      knownSize &&
      typeof title === 'string' &&
      typeof type === 'string' &&
      Object.hasOwn(blockTypes, type) &&
      typeof source === 'string' &&
      Object.hasOwn(sources, source)
    ) {
      content = blockTypes[type](sources[source]());
    }
  } catch (error) {
    console.error(`Block ${key} could not be drawn`, error);
  }
  return (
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
}

export function Dashboard({ layout, sources = registeredSources }: Props) {
  const blocks: unknown[] = Array.isArray(layout) ? layout : [null];
  return (
    <div className={styles.grid}>
      {blocks.map((block, index) => drawBlock(block, sources, index))}
    </div>
  );
}
