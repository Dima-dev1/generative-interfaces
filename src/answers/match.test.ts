import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { questions } from '../questions/index.ts';
import { prepared } from './list.ts';
import { match } from './match.ts';

const wordings: Record<string, string[]> = {
  'support-9': [
    'why did churn go up in spring 2025',
    'What caused the churn increase last spring?',
    'why did so many customers leave in 2025',
  ],
  'management-4': [
    'are we keeping revenue from existing customers?',
    'net revenue retention',
    'do existing customers stay',
  ],
  'management-6': ['how long does our cash last', 'what is our cash runway?', 'runway'],
  'management-7': ['which region is driving growth?', 'growth by region', 'what regions grow'],
  'management-2': [
    'how fast is ARR growing',
    'recurring revenue growth',
    'how quickly is our revenue growing?',
  ],
  'finance-3': ['where is the money going?', 'what do we spend money on', 'cost breakdown'],
  'sales-2': ['show the pipeline by stage', "what's in our pipeline?", 'open deals by stage'],
  'sales-3': ['win rate', 'how often do we win deals?', 'what is the win rate in FY2025'],
  'support-6': [
    'which topics create the most tickets',
    'what are tickets about?',
    'top ticket topics',
  ],
  'marketing-5': [
    'cost per qualified lead by channel',
    'what does a lead cost on each channel?',
    'which channel has the cheapest leads',
  ],
};

const refused = [
  '',
  'what is the weather today',
  'tell me a joke',
  'how many customers do we have?',
  'what is the gross margin',
  'who is closing the most?',
  'how long will the cash last in 2023',
  'why did churn rise in autumn 2024',
  'why did churn rise in August?',
  'how fast is recurring revenue growing last month',
  'where does the money go in DACH',
  'what is our win rate on enterprise',
  'what is in the pipeline for the Nordics',
];

describe('typed questions', () => {
  it('match every prepared question and reasonable rewordings of it', () => {
    for (const { id, text } of prepared) {
      expect(match(text).id, text).toBe(id);
      for (const wording of wordings[id]) expect(match(wording).id, wording).toBe(id);
    }
  });

  it('are refused when unrelated, unprepared or about something the answer does not cover', () => {
    for (const text of refused) {
      const result = match(text);
      expect(result.id, text).toBeNull();
      expect(result.nearest.length, text).toBeGreaterThanOrEqual(2);
      for (const id of result.nearest) expect(prepared.map((q) => q.id)).toContain(id);
    }
  });

  it('suggest the closest prepared question first', () => {
    expect(match('how long will the cash last in 2023').nearest[0]).toBe('management-6');
  });

  it('never suggest an unprepared question as an answer', () => {
    for (const q of questions.filter((x) => !prepared.some((p) => p.id === x.id))) {
      expect(match(q.text).id, q.text).toBeNull();
    }
  });

  it('keep the data set away from the browser', () => {
    for (const file of ['match.ts', 'list.ts', '../questions/index.ts']) {
      const code = readFileSync(new URL(file, import.meta.url), 'utf8');
      expect(code.match(/^import (?!type ).*(data|metrics|registry).*$/m), file).toBeNull();
    }
  });
});
