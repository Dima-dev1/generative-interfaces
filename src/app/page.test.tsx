import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { dataset } from '../data/index.ts';
import { arr, months } from '../metrics/index.ts';
import Home from './page.tsx';

const src = fileURLToPath(new URL('..', import.meta.url));

/** True when the file imports the data set, directly or through other files. Type imports are erased. */
function reachesData(file: string, seen = new Set<string>()): boolean {
  if (seen.has(file)) return false;
  seen.add(file);
  const code = readFileSync(file, 'utf8').replace(/\b(import|export)\s+type\s[^;]*;/g, '');
  const imports = code.matchAll(/(?:from|import)\s*\(?\s*['"]((?:\.|@\/)[^'"]*)['"]/g);
  return [...imports].some(([, path]) => {
    const base = path.startsWith('@/') ? join(src, path.slice(2)) : resolve(dirname(file), path);
    if (/\/data\/(?!types)/.test(base) || base.endsWith('/data')) return true;
    const found = ['', '.ts', '.tsx', '/index.ts', '/index.tsx']
      .map((end) => base + end)
      .find((path) => /\.tsx?$/.test(path) && existsSync(path));
    return found ? reachesData(found, seen) : false;
  });
}

describe('home page', () => {
  it('shows the company name and the current ARR through the renderer', () => {
    const html = renderToStaticMarkup(<Home />);
    const current = arr(dataset, months(dataset).at(-1)!);
    expect(html).toContain('Norvane');
    expect(html).toContain(`£${(current / 1e6).toFixed(1).replace(/\.0$/, '')}m`);
    expect(html).toContain('November 2026');
    expect(html).toContain('data-size="small"');
  });

  it('detects a file that reaches the data set', () => {
    expect(reachesData(join(src, 'dashboard/registry.tsx'))).toBe(true);
  });

  it('keeps the data set out of every client file', () => {
    const offenders = readdirSync(src, { recursive: true, encoding: 'utf8' })
      .filter((name) => /\.tsx?$/.test(name))
      .map((name) => join(src, name))
      .filter((file) =>
        /^\s*(\/\/.*\n|\/\*[\s\S]*?\*\/\s*)*['"]use client['"]/.test(readFileSync(file, 'utf8')),
      )
      .filter((file) => reachesData(file));
    expect(offenders).toEqual([]);
  });
});
