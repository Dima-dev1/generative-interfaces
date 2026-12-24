import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dataset } from '../data/index.ts';
import { months } from '../metrics/index.ts';
import { COMPARISONS, QUESTION_DEPARTMENTS, questions, questionsMarkdown } from './index.ts';

const all = months(dataset);
const periods = {
  'previous-month': all.slice(-2),
  'same-month-last-year': [all.at(-13)!, all.at(-1)!],
  'last-12-months': all.slice(-12),
  'year-on-year': all.slice(-24),
  'financial-years': all,
  'latest-month': all.slice(-1),
};

/** The months a row belongs to; the customer records are a snapshot of the latest month. */
function rowMonths(row: object, fields: string[]): string[] {
  if ('month' in row) return [row.month as string];
  if ('created' in row) {
    const { created, closed } = row as { created: string; closed: string | null };
    // A question about closed deals is only served by deals closed in that month.
    if (fields.includes('closed')) return closed ? [closed.slice(0, 7)] : [];
    return [created.slice(0, 7)];
  }
  return [all.at(-1)!];
}

describe('question list', () => {
  it('has at least 40 questions, 8 per department, with unique ids and texts', () => {
    expect(questions.length).toBeGreaterThanOrEqual(40);
    for (const department of QUESTION_DEPARTMENTS) {
      expect(questions.filter((q) => q.department === department).length).toBeGreaterThanOrEqual(8);
    }
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    expect(new Set(questions.map((q) => q.text)).size).toBe(questions.length);
  });

  it('has the data each question needs for the periods its comparison uses', () => {
    expect(Object.keys(periods)).toEqual([...COMPARISONS]);
    const missing: string[] = [];
    for (const question of questions) {
      expect(question.needs.length).toBeGreaterThan(0);
      for (const { dataset: name, fields } of question.needs) {
        const rows: object[] = dataset[name];
        for (const month of periods[question.comparison]) {
          const found = rows.filter((row) => rowMonths(row, fields).includes(month));
          const complete = found.every((row) => fields.every((field) => Object.hasOwn(row, field)));
          if (!found.length || !complete) missing.push(`${question.id} ${name} ${month}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('matches docs/questions.md', () => {
    const file = new URL('../../docs/questions.md', import.meta.url);
    expect(readFileSync(file, 'utf8')).toBe(questionsMarkdown());
  });
});
