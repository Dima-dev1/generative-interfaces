import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { prepared } from '../answers/list.ts';
import { dataset } from '../data/index.ts';
import { arr, months } from '../metrics/index.ts';
import NotFound from './not-found.tsx';
import { Answer, pickParams, questionParams } from './answer.tsx';
import Home from './page.tsx';
import { address } from './slug.ts';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {} }),
  notFound: () => {
    throw new Error('not found');
  },
}));

const honest = 'These layouts are prepared for these questions. Choosing them with AI comes next.';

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
  it('shows the six figures, the current ARR and the month through the renderer', () => {
    const html = renderToStaticMarkup(<Home />);
    const current = arr(dataset, months(dataset).at(-1)!);
    expect(html).toContain('Norvane');
    expect(html).toContain(`£${(current / 1e6).toFixed(1)}m`);
    expect(html).toContain('November 2026');
    expect(html).toContain('data-type="figures"');
    expect(html.match(/vs last year/g)).toHaveLength(6);
    expect(html).not.toContain('not available');
  });

  it('marks Management as current and leaves the other departments unreachable', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html.match(/Coming soon/g)).toHaveLength(4);
    expect(html).toContain('aria-current="page"');
    // The Management link and one for each prepared question.
    expect(html.match(/<a /g)).toHaveLength(1 + prepared.length);
    for (const { text } of prepared) expect(html).toContain(`href="${address(text)}"`);
    expect(html).toContain(honest);
    expect(html).not.toContain('tabindex="-1"');
  });

  it('draws every answer and narrowed view under its own address', () => {
    expect(questionParams()).toHaveLength(10);
    expect(questionParams()[0].question).toBe('why-did-more-customers-leave-in-spring-2025');
    for (const params of [...questionParams(), ...pickParams()]) {
      const html = renderToStaticMarkup(<Answer {...params} />);
      expect(html).toContain('<h1>');
      expect(html).toContain('href="/"');
      expect(html).toContain(honest);
      expect(html).not.toContain('not available');
      expect(html.toLowerCase().replace(/<[^>]*>/g, ' ')).not.toContain('churn');
    }
  });

  it('refuses an unknown address', () => {
    const [{ question }] = questionParams();
    expect(() => Answer({ question: 'nothing' })).toThrow('not found');
    expect(() => Answer({ question, pick: 'nothing' })).toThrow('not found');
  });

  it('links from the not-found page to the dashboard', () => {
    expect(renderToStaticMarkup(<NotFound />)).toContain('href="/"');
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
