import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHAPES, wobble } from './shapes.ts';
import { COLOR, contrast, TYPE } from './tokens.ts';

const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8').toLowerCase();

describe('design tokens', () => {
  it.each([0, 1])('has readable type and lines in theme %i', (t) => {
    for (const role of ['type', 'quiet', 'ember-type', 'problem'] as const)
      expect(contrast(COLOR[role][t], COLOR.bg[t])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(COLOR.line[t], COLOR.bg[t])).toBeGreaterThanOrEqual(3);
  });

  it('uses the same colours and sizes in the styles', () => {
    for (const [name, [night, morning]] of Object.entries(COLOR))
      expect(css).toContain(`--${name}: light-dark(${morning}, ${night});`.toLowerCase());
    for (const sizes of Object.values(TYPE))
      for (const size of sizes) expect(css).toContain(`${size}px`);
  });

  it('draws every shape the same way each time', () => {
    expect(
      wobble(
        [
          [0, 0],
          [9, 9],
        ],
        3,
      ),
    ).toBe(
      wobble(
        [
          [0, 0],
          [9, 9],
        ],
        3,
      ),
    );
    for (const path of Object.values(SHAPES)) expect(path).toMatch(/^M[\d .-]+Q/);
  });
});
