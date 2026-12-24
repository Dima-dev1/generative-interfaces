// Matches typed text to a prepared question by shared words. It runs in the browser, so it must not
// reach the data set. A refusal is preferred to a wrong answer.
import { questions } from '../questions/index.ts';
import { prepared } from './list.ts';

const THRESHOLD = 0.75;
const NEAREST = 3;

/** Other ways to ask each prepared question. */
const wordings: Record<string, string[]> = {
  'support-9': [
    'churn',
    'why did churn rise',
    'why did more customers leave',
    'what caused the churn increase',
    'why did customers leave',
  ],
  'management-4': ['net revenue retention', 'keep existing customers'],
  'management-6': ['cash runway', 'runway', 'how long does the cash last'],
  'management-7': ['growth by region', 'what regions grow'],
  'management-2': ['revenue growth'],
  'finance-3': ['where is the money going', 'spend money', 'cost breakdown'],
  'sales-2': ['pipeline', 'pipeline by stage', 'open deals by stage'],
  'sales-3': ['win rate', 'how often do we win deals'],
  'support-6': ['top ticket topics', 'what are tickets about'],
  'marketing-5': ['cost per lead by channel', 'which channel has the cheapest leads'],
};

/** Periods an answer shows; text naming any other period, or any region or plan, is refused. */
const covered: Record<string, string[]> = {
  'support-9': ['spring', 'march', 'april', 'may', 'june', '2025'],
  'management-2': ['2023', '2024', '2025', '2026'],
  'management-4': ['last 12 months'],
  'management-7': ['last 12 months'],
  'finance-3': ['2025', '2026'],
  'sales-3': ['2023', '2024', '2025', '2026'],
  'support-6': ['last 12 months'],
  'marketing-5': ['last 12 months'],
};

const PERIOD =
  /\b(?:last 12 months|(?:last|this|next|past) (?:week|month|quarter|year)|today|yesterday|tomorrow|january|february|march|april|june|july|august|september|october|november|december|(?:in|during) may|may (?=20)|spring|summer|autumn|winter|q[1-4]|(?:fy ?)?20\d\d|fy ?\d\d)\b/g;
const SEGMENT =
  /\b(?:uk|ireland|britain|dach|germany|nordics?|america|team|business (?:plan|customers)|enterprise)\b/;

const STOP = new Set(
  (
    'a an the is are was were be do does did will would we our us i me you your it its there their ' +
    'of in on to for by with and or per each what which how why who when where have has had ' +
    'much many so any can show tell give please'
  ).split(' '),
);

const SAME: Record<string, string[]> = {
  rise: ['rose', 'rising', 'increase', 'increased', 'up', 'spike'],
  leave: ['left', 'leaving', 'lose', 'lost', 'losing'],
  revenue: ['arr', 'income'],
  grow: ['growing', 'growth', 'grows'],
  fast: ['quickly'],
  keep: ['keeping', 'retain', 'retention', 'stay'],
  cost: ['costs', 'spend', 'spending'],
  go: ['going', 'goes'],
  cause: ['caused', 'causes', 'create', 'creates'],
  most: ['top'],
  cheap: ['cheapest'],
  drive: ['driving', 'drives'],
};
const canonical = new Map(
  Object.entries(SAME).flatMap(([word, others]) => others.map((other) => [other, word])),
);

function words(text: string) {
  const all = text.match(/[a-z0-9]+/g) ?? [];
  return new Set(
    all
      .filter((word) => !STOP.has(word) && !['annual', 'recurring'].includes(word))
      .map((word) => canonical.get(word) ?? word.replace(/(?<=\w{3})s$/, '')),
  );
}

const normal = (text: string) => text.toLowerCase().replace(/['’]s\b/g, '');

/** Twice the shared words over all words, so that both missing and extra words count. */
function likeness(a: Set<string>, b: Set<string>) {
  const shared = [...a].filter((word) => b.has(word)).length;
  return shared ? (2 * shared) / (a.size + b.size) : 0;
}

const candidates = questions.map(({ id, text }) => ({
  id,
  // The period in a question's own wording is checked separately.
  variants: [text, ...(wordings[id] ?? [])].map((t) => words(normal(t).replace(PERIOD, ''))),
}));
const isPrepared = (id: string) => prepared.some((q) => q.id === id);

export interface Match {
  /** The question to show, or null when we can't answer. */
  id: string | null;
  /** Prepared questions closest to the text, the closest first. */
  nearest: string[];
}

export function match(text: string): Match {
  const typed = normal(text);
  const periods = (typed.match(PERIOD) ?? []).map((p) =>
    p
      .replace(/^fy ?(?=\d\d$)/, '20')
      .replace(/^(?:fy ?|in |during )/, '')
      .trim(),
  );
  const asked = words(typed.replace(PERIOD, ''));
  const scored = candidates.map(({ id, variants }) => ({
    id,
    score: Math.max(...variants.map((v) => likeness(asked, v))),
  }));
  // On a tie the unprepared question wins, which refuses.
  scored.sort((a, b) => b.score - a.score || Number(isPrepared(a.id)) - Number(isPrepared(b.id)));
  const [best] = scored;
  const answered =
    best.score >= THRESHOLD &&
    isPrepared(best.id) &&
    !SEGMENT.test(typed) &&
    periods.every((period) => covered[best.id]?.includes(period));

  const order = (id: string) => prepared.findIndex((q) => q.id === id);
  const nearest = scored
    .filter((c) => isPrepared(c.id))
    .sort((a, b) => b.score - a.score || order(a.id) - order(b.id))
    .slice(0, NEAREST)
    .map((c) => c.id);
  return { id: answered ? best.id : null, nearest };
}
