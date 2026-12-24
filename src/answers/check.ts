import { DIAGRAMS, type Scene } from '../contracts/scene.ts';
import { ASKED } from './questions.ts';

/** A scene is drawn only if everything it names exists. */
export function isDrawable(scene: Scene): boolean {
  const ids = new Set(scene.data.items.map((item) => item.id));
  const named = [...scene.lit, ...scene.data.links.flatMap((l) => [l.from, l.to])];
  const slots = [...scene.sentence.template.matchAll(/\{(\w+)\}/g)];
  return (
    DIAGRAMS.includes(scene.diagram) &&
    named.every((id) => ids.has(id)) &&
    slots.every(([, name]) => Object.hasOwn(scene.sentence.slots, name)) &&
    scene.facts.length <= 2 &&
    scene.followUps.length >= 2 &&
    scene.followUps.length <= 3 &&
    scene.followUps.every((f) => Object.hasOwn(ASKED, f.to))
  );
}
