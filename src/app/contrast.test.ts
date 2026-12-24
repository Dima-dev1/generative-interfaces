import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./globals.css', import.meta.url), 'utf8');
const themes = css
  .split('@media (prefers-color-scheme: dark)')
  .map((part) =>
    Object.fromEntries([...part.matchAll(/--([\w-]+): (#\w{6});/g)].map((m) => [m[1], m[2]])),
  );

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

describe.each([
  ['light', themes[0]],
  ['dark', themes[1]],
])('%s colours', (_name, colours) => {
  it.each(['text', 'muted', 'accent', 'good', 'bad'])('%s text reads on both grounds', (name) => {
    expect(contrast(colours[name], colours.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colours[name], colours.background)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(['accent', 'prior-1', 'prior-2', 'prior-3'])('%s marks stand out', (name) => {
    expect(contrast(colours[name], colours.surface)).toBeGreaterThanOrEqual(3);
  });
});
