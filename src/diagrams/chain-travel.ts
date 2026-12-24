/** The change between globe and chain: what the stage keeps and where the route is at `p`. */
import type { Scene } from '@/contracts/scene';
import { ease, facing, greatCircle, mix, project, RIDERS, type Route } from '@/globe/unroll';
import { BRISTOL, centreOf, type Frame } from '@/globe/view';
import type { Pixel, Size } from './chain';

export interface Memory {
  scene: Scene | null;
  /** The last globe and chain pictures, kept so `p` can run between them. */
  globe: Scene | null;
  chain: Scene | null;
  travels: boolean;
  /** The same scene again with new numbers: everything moves at once. */
  live: boolean;
}

export const FORGOTTEN: Memory = {
  scene: null,
  globe: null,
  chain: null,
  travels: false,
  live: false,
};

export function remember(memory: Memory, scene: Scene): Memory {
  if (scene === memory.scene) return memory;
  const pair = [memory.scene?.diagram, scene.diagram].sort().join();
  return {
    scene,
    globe: scene.diagram === 'globe' ? scene : memory.globe,
    chain: scene.diagram === 'chain' ? scene : memory.chain,
    travels: pair === 'chain,globe',
    live: scene.id === memory.scene?.id,
  };
}

/**
 * Screen points of the route at `p`. It starts on the globe as drawn (in `frame`) and is handed
 * over to the unrolling line, which ends on the chain.
 */
export function routeAt(p: number, globe: Scene, frame: Frame, size: Size): Pixel[] {
  const from = globe.data.items.find((item) => item.id === 'port:santos')?.at ?? [-23.96, -46.33];
  const route: Route = { from, to: BRISTOL, start: centreOf(globe) };
  const points = mix(p, route, size);
  const t = ease(p, 0, 0.35);
  return points.map((point, i) => {
    const [x, y] = facing(greatCircle(from, BRISTOL, i / (points.length - 1)), route.start);
    const flat = project(point, size);
    return [
      (frame.cx + frame.r * x) * (1 - t) + flat[0] * t,
      (frame.cy - frame.r * y) * (1 - t) + flat[1] * t,
    ];
  });
}

/** How strongly each part shows at `p`. */
export const shown = (p: number) => ({
  globe: 1 - ease(p, 0.15, 0.6),
  riders: ease(p, 0.15, 0.4),
  /** Roastery, warehouse, cafés and all words. */
  rest: ease(p, 0.75, 1),
  /** The hand-drawn line takes over from the moving one. */
  drawn: ease(p, 0.89, 1),
});

/** Which route sample a station rides, if any. The roastery waits for the end of the line. */
export const riderOf = (index: number): number | undefined =>
  [RIDERS.farm, RIDERS.port, RIDERS.ship][index];
