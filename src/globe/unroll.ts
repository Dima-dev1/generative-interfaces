/** Globe to chain. World units are stage pixels at z = 0, origin in the middle, y up. */
import type { LatLon } from '@/contracts/data';
import { chainLayout, type Pixel, type Size } from '@/diagrams/chain';

export type Vec = [x: number, y: number, z: number];

export const SAMPLES = 128;
/** Samples that farm, port, ship and roastery ride. */
export const RIDERS = { farm: 0, port: 42, ship: 85, roastery: SAMPLES - 1 } as const;
export const FOV = 35;

const RAD = Math.PI / 180;

export function ease(p: number, from: number, to: number): number {
  const t = Math.min(1, Math.max(0, (p - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

const lerp = (a: number, b: number, t: number) => a * (1 - t) + b * t;
const mixVec = (a: Vec, b: Vec, t: number): Vec => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

/** Point on the unit sphere; latitude 0, longitude 0 is +z, north is +y. */
export function onSphere([lat, lon]: LatLon): Vec {
  const c = Math.cos(lat * RAD);
  return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)];
}

function toLatLon([x, y, z]: Vec): LatLon {
  return [Math.atan2(y, Math.hypot(x, z)) / RAD, Math.atan2(x, z) / RAD];
}

/** Point a fraction `t` of the way along the great circle. The ends must differ. */
export function greatCircle(from: LatLon, to: LatLon, t: number): Vec {
  const a = onSphere(from);
  const b = onSphere(to);
  const angle = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
  const u = Math.sin((1 - t) * angle) / Math.sin(angle);
  const v = Math.sin(t * angle) / Math.sin(angle);
  return [a[0] * u + b[0] * v, a[1] * u + b[1] * v, a[2] * u + b[2] * v];
}

/** Turns a sphere point so that `centre` faces the camera, north up. */
export function facing([x, y, z]: Vec, [lat, lon]: LatLon): Vec {
  const sLon = Math.sin(lon * RAD);
  const cLon = Math.cos(lon * RAD);
  const sLat = Math.sin(lat * RAD);
  const cLat = Math.cos(lat * RAD);
  const side = x * cLon - z * sLon;
  const front = x * sLon + z * cLon;
  return [side, y * cLat - front * sLat, y * sLat + front * cLat];
}

export const cameraDistance = ({ height }: Size) => height / 2 / Math.tan((FOV / 2) * RAD);

export function toPlane([x, y]: Pixel, { width, height }: Size): Vec {
  return [x - width / 2, height / 2 - y, 0];
}

/** Where the camera at (0, 0, cameraDistance) shows a world point, in stage pixels. */
export function project([x, y, z]: Vec, size: Size): Pixel {
  const scale = cameraDistance(size) / (cameraDistance(size) - z);
  return [size.width / 2 + x * scale, size.height / 2 - y * scale];
}

/** The chain line, cut so that each rider's sample sits exactly on its station. */
export function flatRoute(size: Size): Pixel[] {
  const stations = chainLayout(size);
  const stops = Object.entries(RIDERS) as [keyof typeof RIDERS, number][];
  return Array.from({ length: SAMPLES }, (_, i) => {
    const next = Math.max(
      1,
      stops.findIndex(([, at]) => at >= i),
    );
    const [a, start] = stops[next - 1]!;
    const [b, end] = stops[next]!;
    const t = (i - start) / (end - start);
    return [lerp(stations[a][0], stations[b][0], t), lerp(stations[a][1], stations[b][1], t)];
  });
}

export interface Route {
  from: LatLon;
  to: LatLon;
  /** Where the globe looks before it starts to turn. */
  start: LatLon;
}

/** World positions of the route samples at progress `p`, 0 (globe) to 1 (chain). */
export function mix(p: number, { from, to, start }: Route, size: Size): Vec[] {
  const middle = toLatLon(greatCircle(from, to, 0.5));
  const turn = ease(p, 0, 0.25);
  // Longitude takes the short way round.
  const dLon = ((((middle[1] - start[1]) % 360) + 540) % 360) - 180;
  const centre: LatLon = [lerp(start[0], middle[0], turn), start[1] + dLon * turn];
  const radius = size.height * lerp(0.36, 0.9, ease(p, 0.15, 0.75));
  return flatRoute(size).map((pixel, i) => {
    const s = i / (SAMPLES - 1);
    const point = facing(greatCircle(from, to, s), centre);
    const sphere: Vec = [point[0] * radius, point[1] * radius, point[2] * radius];
    // Later samples leave later, so the line unrolls.
    const t = ease(p, 0.15 + 0.1 * s, 0.65 + 0.1 * s);
    const out = mixVec(sphere, toPlane(pixel, size), t);
    out[2] += size.height * 0.1 * 4 * t * (1 - t);
    return out;
  });
}
