import { describe, expect, it } from 'vitest';
import { isDrawable } from './check.ts';
import { ASKED, QUESTIONS } from './questions.ts';
import { sceneFor } from './scenes.ts';

describe('prepared answers', () => {
  it('has thirty questions', () => {
    expect(Object.keys(QUESTIONS)).toHaveLength(30);
  });

  it.each(Object.keys(ASKED))('answers %s with a drawable scene', (id) => {
    const scene = sceneFor(id)!;
    expect(isDrawable(scene)).toBe(true);
    expect(scene.data.items.length).toBeGreaterThan(0);
    const said = JSON.stringify(scene);
    expect(said).not.toMatch(/churn|undefined|NaN|Infinity|null|day null/i);
    expect(new Set(scene.data.items.map((i) => i.id)).size).toBe(scene.data.items.length);
  });

  it('plays the main story by follow-ups', () => {
    const story = ['port', 'port-gap', 'port-fall', 'port-choice', 'port-yes'];
    expect(story.map((id) => sceneFor(id)!.diagram)).toEqual([
      'globe',
      'chain',
      'domino',
      'flow',
      'people',
    ]);
    story.slice(1).forEach((to, i) => {
      expect(sceneFor(story[i])!.followUps.map((f) => f.to)).toContain(to);
    });
    expect(sceneFor('constructor')).toBeNull();
  });
});
