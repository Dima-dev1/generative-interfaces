import type { Scene, SceneItem } from '../contracts/scene.ts';
import { dataset } from '../data/index.ts';

const { farms, ports } = dataset.company;

export const places: SceneItem[] = [
  ...farms.map((f) => ({ id: `farm:${f.id}`, label: f.name, caption: f.country, at: f.at })),
  ...ports.map((p) => ({ id: `port:${p.id}`, label: p.name, caption: p.country, at: p.at })),
];

/** The globe of the first screen; the ember rests on a Brazilian farm. */
export const home: Scene = {
  id: 'home',
  question: 'Ask us anything about our coffee.',
  diagram: 'globe',
  lit: [`farm:${farms[0].id}`],
  sentence: { template: '', slots: {} },
  facts: [],
  followUps: [],
  source: 'Prepared answer',
  data: { items: places, links: [] },
};
