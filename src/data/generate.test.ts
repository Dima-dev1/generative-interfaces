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
});
