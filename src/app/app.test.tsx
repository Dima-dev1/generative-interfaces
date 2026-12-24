import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { isDrawable } from '../answers/check.ts';
import { home } from '../answers/home.ts';
import { match } from '../answers/match.ts';
import { layout } from '../stage/registry.ts';
import Ask from './ask/page.tsx';
import Home from './page.tsx';

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, '|')
    .split('|')
    .filter(Boolean);

describe('first screen', () => {
  it('shows only the question box, four suggestions and one quiet line', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(text(html)).toHaveLength(6);
    expect(html).toContain('Emberly is made up.');
    expect(html.match(/<li>/g)).toHaveLength(4);
    expect(html).toContain('<input');
  });

  it('draws every item inside the width of the screen', () => {
    for (const item of layout(home, { width: 1280, height: 800 })) {
      expect(item.x).toBeGreaterThan(1280 / 3);
      expect(item.x).toBeLessThan(1280);
    }
  });
});

describe('asking', () => {
  it('matches a prepared question however it is typed', () => {
    expect(match('  the port in brazil is closed, what happens')).toBe('port');
    expect(match("What if it doesn't rain in Brazil?")).toBe('rain');
    expect(match('a'.repeat(201))).toBeNull();
  });

  it('refuses anything else and offers the nearest questions', async () => {
    const page = await Ask({ searchParams: Promise.resolve({ q: 'who owns the milk?' }) });
    const html = renderToStaticMarkup(page);
    expect(html).toContain('I can’t answer that yet');
    expect(html.match(/<li>/g)).toHaveLength(3);
  });

  it('does not draw a picture that names unknown things', () => {
    const good = {
      ...home,
      followUps: [
        { label: 'a', to: 'from' },
        { label: 'b', to: 'price' },
      ],
    };
    expect(isDrawable(good)).toBe(true);
    for (const bad of [
      { diagram: 'pie' as 'cup' },
      { lit: ['farm:nowhere'] },
      { sentence: { template: '{x}', slots: {} } },
      { followUps: [{ label: 'a', to: 'constructor' }, good.followUps[1]] },
    ])
      expect(isDrawable({ ...good, ...bad })).toBe(false);
  });
});
