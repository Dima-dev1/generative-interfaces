// The questions that have a screen, in the order they are suggested: the first four are shown first.
// The browser gets this file, so it must not reach the data set.
import { questions } from '../questions/index.ts';

export const MAIN_SUGGESTIONS = 4;

const order = [
  'support-9',
  'management-4',
  'management-6',
  'management-7',
  'management-2',
  'finance-3',
  'sales-2',
  'sales-3',
  'support-6',
  'marketing-5',
];

export const prepared = order.map((id) => ({
  id,
  text: questions.find((q) => q.id === id)!.text,
}));
