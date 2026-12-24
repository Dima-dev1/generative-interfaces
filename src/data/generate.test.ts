import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { serialize, simulate } from '../../scripts/simulate.ts';

const folder = new URL('./generated/', import.meta.url);

describe('data generator', () => {
  it('produces files identical to the committed ones', () => {
    const files = serialize(simulate());
    expect(readdirSync(folder).sort()).toEqual(Object.keys(files).sort());
    for (const [file, text] of Object.entries(files)) {
      // Compared as a boolean: a diff of these files would flood the output.
      expect(readFileSync(new URL(file, folder), 'utf8') === text, file).toBe(true);
    }
  });

  it('never repeats a word in a name', () => {
    const data = simulate();
    const names = [
      ...data.customers.map((c) => c.name),
      ...data.deals.flatMap((d) => [d.company, d.owner]),
      ...data.campaigns.map((c) => c.campaign),
    ];
    const repeated = names.filter((name) => {
      const words = name.toLowerCase().split(/[\s-]+/);
      return new Set(words).size !== words.length;
    });
    expect([...new Set(repeated)]).toEqual([]);
  });

  it('keeps different prospects apart', () => {
    const prospects = simulate().deals.filter((d) => d.stage !== 'won');
    expect(new Set(prospects.map((d) => d.company)).size).toBeGreaterThan(650);
  });
});
