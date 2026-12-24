/** One stop above, what we can do in a row below, right of the words. Pure. */
import type { SceneItem } from '../contracts/scene.ts';
import type { Pixel, Size } from './chain.ts';

export function flowLayout([, ...choices]: SceneItem[], { width, height }: Size): Pixel[] {
  const left = width / 3 + 48;
  const span = width - 48 - left;
  const step = span / choices.length;
  return [
    [left + span / 2, height * 0.28],
    ...choices.map((_, i): Pixel => [left + step * (i + 0.5), height * 0.62]),
  ];
}
