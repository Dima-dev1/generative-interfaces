'use client';

import { animate, AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import type { Scene } from '../contracts/scene.ts';
import { ChainLine } from '../diagrams/chain-line.tsx';
import { FORGOTTEN, remember, riderOf, routeAt, shown } from '../diagrams/chain-travel.ts';
import { FLAME } from '../design/logo.ts';
import { SHAPES, wobble } from '../design/shapes.ts';
import { FADE, MOTION, ORDER, STAGGER } from '../design/tokens.ts';
import { Globe } from '../globe/Globe.tsx';
import { RIDERS } from '../globe/unroll.ts';
import { closedPort } from '../globe/view.ts';
import { useTurn } from './useTurn.ts';
import { globeFrame, layout, type Size } from './registry.ts';

const SetScene = createContext<(scene: Scene | null) => void>(() => {});

/** A page hands its scene to the stage, which stays across addresses. */
export function Show({ scene }: { scene: Scene }) {
  const set = useContext(SetScene);
  useEffect(() => set(scene), [set, scene]);
  return null;
}

const tilePath = (w: number) =>
  wobble(
    [
      [-w / 2, -72],
      [w / 2, -72],
      [w / 2, 72],
      [-w / 2, 72],
    ],
    7,
    true,
  );

export function Stage({ children }: { children: ReactNode }) {
  const [memory, setScene] = useReducer(
    (m: typeof FORGOTTEN, next: Scene | null) => (next ? remember(m, next) : m),
    FORGOTTEN,
  );
  const { scene } = memory;
  const [size, setSize] = useState<Size>({ width: 1280, height: 800 });
  const still = useReducedMotion();

  useEffect(() => {
    const read = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);

  // One progress value, 0 globe and 1 chain. A new target starts from where it is now.
  const target = scene?.diagram === 'chain' ? 1 : 0;
  const travels = memory.travels && !still;
  const [progress, setProgress] = useState(0);
  const current = useRef(0);
  useEffect(() => {
    const set = (v: number) => {
      current.current = v;
      setProgress(v);
    };
    const run = animate(current.current, target, {
      ...(travels ? MOTION.camera : { duration: 0 }),
      onUpdate: set,
      // An instant change may finish without an update.
      onComplete: () => set(target),
    });
    return () => run.stop();
  }, [target, travels]);
  const p = travels ? progress : target;
  const moving = p !== target;
  const part = shown(p);
  const chain = moving || target === 1 ? memory.chain : null;
  const globe = moving || scene?.diagram === 'globe' ? memory.globe : null;
  const picture = chain ?? scene;

  const turn = useTurn(!still && !moving && scene?.diagram === 'globe' && !closedPort(scene));
  const route =
    moving && memory.globe ? routeAt(p, memory.globe, globeFrame(size, memory.globe), size) : null;
  const items = (picture ? layout(picture, size, turn) : []).map((item, i) => {
    const sample = riderOf(i);
    const [x, y] = route && sample !== undefined ? route[sample] : [item.x, item.y];
    const seen = !moving ? 1 : sample === undefined ? part.rest : part.riders;
    return { ...item, x, y, seen };
  });
  const at = new Map(items.map((item) => [item.id, item]));
  const gap = chain ? chain.data.items.findIndex((item) => item.state === 'problem') : -1;
  // The ember rides the head of the route to the port, then runs on ahead of a gap.
  // With nothing to light on the domino it waits at the first tile.
  const lit =
    at.get(picture?.lit[0] ?? '') ?? (picture?.diagram === 'domino' ? items[0] : undefined);
  const rest = gap > 0 ? items.at(-1) : lit;
  const head = route?.[Math.round(p * RIDERS.port)];
  const ember = head ? { x: head[0], y: head[1] } : rest;
  // Reduced motion: a new key per scene, so old and new cross-fade and nothing travels.
  const key = (id: string) => (still ? `${scene?.id}/${id}` : id);
  const arrive = (i: number) =>
    still ? { duration: FADE } : { ...MOTION.arrive, delay: ORDER.arrive + i * STAGGER };
  const leave = { opacity: 0, transition: still ? { duration: FADE } : MOTION.leave };
  // While the globe turns, places follow it at once.
  // While `p` runs, it alone places things.
  const travel =
    moving || memory.live
      ? { duration: 0 }
      : turn
        ? { duration: 0.2, ease: 'linear' as const }
        : { ...MOTION.travel, delay: ORDER.travel };
  // A tile keeps its place while the slider changes who stands on it.
  const slot = (id: string, i: number) => (scene?.diagram === 'domino' ? `tile:${i}` : id);
  const fade = { duration: still ? FADE : 0 };

  return (
    <SetScene.Provider value={setScene}>
      <svg className="stage wide" aria-hidden="true">
        <AnimatePresence>
          {globe && (
            <motion.g
              key={key('globe')}
              initial={{ opacity: still ? 0 : part.globe }}
              animate={{ opacity: part.globe, transition: fade }}
              exit={{ opacity: 0, transition: fade }}
            >
              <Globe scene={globe} frame={globeFrame(size, globe)} turn={turn} />
            </motion.g>
          )}
          {chain && (
            <motion.g
              key={key('line')}
              initial={{ opacity: still ? 0 : 1 }}
              animate={{ opacity: 1, transition: fade }}
              exit={{ opacity: 0, transition: fade }}
            >
              <ChainLine size={size} p={p} route={route ?? undefined} gap={gap} />
            </motion.g>
          )}
          {(chain ? [] : (scene?.data.links ?? [])).map((link) => {
            const from = at.get(link.from)!;
            const to = at.get(link.to)!;
            return (
              <motion.path
                key={`${scene!.id}/${link.from}>${link.to}`}
                className={`shape link ${link.state ?? ''}`}
                d={
                  // In the charts a line leaves under the words and stops above the next drawing.
                  scene!.diagram === 'flow' || scene!.diagram === 'people'
                    ? `M${from.x} ${from.y + 74} L${to.x} ${to.y - 32}`
                    : `M${from.x} ${from.y} L${to.x} ${to.y}`
                }
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: arrive(0) }}
                exit={leave}
              />
            );
          })}
          {items.map((item, i) => (
            <motion.g
              key={key(slot(item.id, i))}
              className={item.state}
              initial={{ x: item.x, y: item.y, opacity: 0 }}
              animate={{
                x: item.x,
                y: item.y,
                opacity: (item.state === 'quiet' ? 0.6 : 1) * item.seen,
                transition: { x: travel, y: travel, opacity: moving ? travel : arrive(i) },
              }}
              exit={leave}
            >
              <g transform={item.lean ? `rotate(${item.lean} 0 72)` : undefined}>
                {item.tile && (
                  <path className={`shape tile ${item.state ?? ''}`} d={tilePath(item.tile)} />
                )}
                <path
                  className={`shape ${item.state ?? ''}`}
                  transform={`translate(-24 -24)`}
                  d={SHAPES[item.shape]}
                  style={chain ? { fill: 'var(--bg)' } : undefined}
                />
                {item.state === 'problem' && <path className="shape problem" d="M-20 20 L20 -20" />}
              </g>
              {item.named && (
                <g opacity={moving ? part.rest : 1}>
                  {/* Tile names alternate in height so neighbours do not collide. */}
                  <text y={item.tile ? 100 + (i % 2) * 40 : 44}>{item.label}</text>
                  <text className="small" y={item.tile ? 118 + (i % 2) * 40 : 62}>
                    {item.caption}
                  </text>
                </g>
              )}
            </motion.g>
          ))}
        </AnimatePresence>
        {ember && (
          <motion.g
            initial={false}
            animate={{ x: ember.x + (head ? 0 : 24), y: ember.y - (head ? 0 : 24) }}
            transition={still ? { duration: 0 } : travel}
          >
            <motion.g
              animate={still ? undefined : { scale: [1, 1.18, 1] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            >
              <path className="ember" d={FLAME} transform="scale(0.34) translate(-24 -24)" />
            </motion.g>
          </motion.g>
        )}
      </svg>
      {children}
    </SetScene.Provider>
  );
}
