/** Orthographic view of the globe. Also the flat picture shown without WebGL. */
import type { LatLon } from '@/contracts/data';
import type { Scene } from '@/contracts/scene';
import { facing, greatCircle, onSphere, type Vec } from './unroll';

export const BRISTOL: LatLon = [51.45, -2.59];

export interface Frame {
  r: number;
  cx: number;
  cy: number;
}

export const closedPort = (scene: Scene) =>
  scene.data.items.find((item) => item.state === 'problem')?.id;

/** Turned to the lit place, so it is on the side that faces us. */
export function centreOf(scene: Scene, turn = 0): LatLon {
  const lon = scene.data.items.find((item) => item.id === scene.lit[0])?.at?.[1] ?? -45;
  return [15, lon + 20 + turn];
}

/** Screen point, or null on the far side. */
function show([x, y, z]: Vec, { r, cx, cy }: Frame): [number, number] | null {
  return z < 0 ? null : [cx + r * x, cy - r * y];
}

export const spot = (at: LatLon, centre: LatLon, frame: Frame) =>
  show(facing(onSphere(at), centre), frame);

/** SVG path of the visible part of the great circle. */
export function arc(from: LatLon, to: LatLon, centre: LatLon, frame: Frame): string {
  let pen = 'M';
  let d = '';
  for (let i = 0; i <= 48; i++) {
    const point = show(facing(greatCircle(from, to, i / 48), centre), frame);
    if (point) d += `${pen}${point[0].toFixed(1)} ${point[1].toFixed(1)}`;
    pen = point ? 'L' : 'M';
  }
  return d;
}
