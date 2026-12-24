import { QUESTION_MAX_LENGTH } from '../contracts/ai.ts';
import { ASKED, SUGGESTIONS, type SceneId } from './questions.ts';

const plain = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9£é]+/g, ' ')
    .trim();

const known = [
  ...Object.entries(ASKED).map(([to, text]) => ({ text, to: to as SceneId })),
  ...SUGGESTIONS,
];

export function match(text: string): SceneId | null {
  if (text.length > QUESTION_MAX_LENGTH) return null;
  return known.find((k) => plain(k.text) === plain(text))?.to ?? null;
}

/** The three questions that share the most words with the text. */
export function nearest(text: string): SceneId[] {
  const words = new Set(plain(text.slice(0, QUESTION_MAX_LENGTH)).split(' '));
  const score = (question: string) =>
    plain(question)
      .split(' ')
      .reduce((sum, word) => sum + (words.has(word) ? word.length : 0), 0);
  return Object.entries(ASKED)
    .map(([id, question]) => ({ id: id as SceneId, score: score(question) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((k) => k.id);
}
