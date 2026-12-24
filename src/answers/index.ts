// Everything an answer page needs. Server only: sentences and picks read the data set.
import { sources } from '../dashboard/registry.tsx';
import type { BarsData, MonthsData } from '../dashboard/types.ts';
import { screens } from './screens.ts';
import { sentences } from './sentences.ts';

export { followUps, screens } from './screens.ts';
export { MAIN_SUGGESTIONS, prepared } from './list.ts';

export const sentence = (id: string) => sentences[id]();

/** The values that can be picked on a screen: those of its selecting block. */
export function pickIds(id: string): string[] {
  const block = screens.find((s) => s.id === id)?.blocks.find((b) => b.selects);
  if (!block) return [];
  const data = sources[block.source]() as MonthsData | BarsData;
  return 'months' in data ? data.months : data.items.map((item) => item.id);
}
