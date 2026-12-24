'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import type { Scene } from '../contracts/scene.ts';
import { SHAPES } from '../design/shapes.ts';
import { FADE, MOTION, ORDER, STAGGER } from '../design/tokens.ts';
import { Globe } from '../globe/Globe.tsx';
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

export function Stage({ children }: { children: ReactNode }) {
  const [scene, setScene] = useState<Scene | null>(null);
  const [size, setSize] = useState<Size>({ width: 1280, height: 800 });
  const still = useReducedMotion();

  useEffect(() => {
    const read = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);

  const turn = useTurn(!still && scene?.diagram === 'globe' && !closedPort(scene));
  const items = scene ? layout(scene, size, turn) : [];
  const at = new Map(items.map((item) => [item.id, item]));
  const ember = scene && at.get(scene.lit[0]);
  // Reduced motion: a new key per scene, so old and new cross-fade and nothing travels.
  const key = (id: string) => (still ? `${scene?.id}/${id}` : id);
  const arrive = (i: number) =>
    still ? { duration: FADE } : { ...MOTION.arrive, delay: ORDER.arrive + i * STAGGER };
  const leave = { opacity: 0, transition: still ? { duration: FADE } : MOTION.leave };
  // While the globe turns, places follow it at once.
  const travel = turn
    ? { duration: 0.2, ease: 'linear' as const }
    : { ...MOTION.travel, delay: ORDER.travel };

  return (
    <SetScene.Provider value={setScene}>
      <svg className="stage wide" aria-hidden="true">
        {scene?.diagram === 'globe' && (
          <Globe scene={scene} frame={globeFrame(size, scene)} turn={turn} />
        )}
        <AnimatePresence>
          {scene?.data.links.map((link) => {
            const from = at.get(link.from)!;
            const to = at.get(link.to)!;
            return (
              <motion.path
                key={`${scene.id}/${link.from}>${link.to}`}
                className={`shape link ${link.state ?? ''}`}
                d={`M${from.x} ${from.y} L${to.x} ${to.y}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: arrive(0) }}
                exit={leave}
              />
            );
          })}
          {items.map((item, i) => (
            <motion.g
              key={key(item.id)}
              className={item.state}
              initial={{ x: item.x, y: item.y, opacity: 0 }}
              animate={{
                x: item.x,
                y: item.y,
                opacity: item.state === 'quiet' ? 0.6 : 1,
                transition: { x: travel, y: travel, opacity: arrive(i) },
              }}
              exit={leave}
            >
              <path
                className={`shape ${item.state ?? ''}`}
                transform={`translate(-24 -24)`}
                d={SHAPES[item.shape]}
              />
              {item.state === 'problem' && <path className="shape problem" d="M-20 20 L20 -20" />}
              {item.named && (
                <>
                  <text y={44}>{item.label}</text>
                  <text className="small" y={62}>
                    {item.caption}
                  </text>
                </>
              )}
            </motion.g>
          ))}
        </AnimatePresence>
        {ember && (
          <motion.g
            initial={false}
            animate={{ x: ember.x + 24, y: ember.y - 24 }}
            transition={still ? { duration: 0 } : travel}
          >
            <motion.circle
              className="ember"
              r={7}
              animate={still ? undefined : { scale: [1, 1.18, 1] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            />
          </motion.g>
        )}
      </svg>
      {children}
    </SetScene.Provider>
  );
}
