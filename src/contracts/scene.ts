export const DIAGRAMS = [
  'globe',
  'chain',
  'domino',
  'flow',
  'people',
  'points',
  'cup',
  'river',
  'timeline',
  'compare',
  'heatmap',
  'roastery',
] as const;

export type DiagramName = (typeof DIAGRAMS)[number];

export type ItemState = 'normal' | 'quiet' | 'lit' | 'problem';

/** One drawn thing. An id keeps its element across diagrams, so it can travel. */
export interface SceneItem {
  id: string;
  label: string;
  /** Ready-to-show text under the label: a number, a day, a role. */
  caption?: string;
  value?: number;
  state?: ItemState;
  /** Latitude and longitude, for items with a place on the globe. */
  at?: [number, number];
}

export interface SceneLink {
  from: string;
  to: string;
  state?: ItemState;
}

export interface DiagramData {
  items: SceneItem[];
  links: SceneLink[];
  /** Set where the "days closed" slider applies, 0 to 90. */
  closedDays?: number;
}

/** `{name}` in the template is replaced by the slot of that name. */
export interface Sentence {
  template: string;
  slots: Record<string, { text: string; number?: boolean }>;
}

export interface Fact {
  value: string;
  label: string;
}

export interface FollowUp {
  label: string;
  /** Id of the scene it opens. */
  to: string;
}

export type SourceLabel = 'Prepared answer' | 'Chosen by AI';

export interface Scene {
  /** Also the last part of the scene's address. */
  id: string;
  question: string;
  diagram: DiagramName;
  /** Ids of items in `data`. */
  lit: string[];
  sentence: Sentence;
  /** At most two. */
  facts: Fact[];
  /** Two or three. */
  followUps: FollowUp[];
  source: SourceLabel;
  data: DiagramData;
}
