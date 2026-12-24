'use client';

import { useMemo, useState } from 'react';
import type { Company } from '../contracts/data.ts';
import type { Scene } from '../contracts/scene.ts';
import { fallScene } from '../diagrams/domino.ts';
import { Answer } from './Answer.tsx';
import { Show } from './Stage.tsx';

/** The domino answer with its slider: everything on screen follows the number of days. */
export function FallStory({ scene, company }: { scene: Scene; company: Company }) {
  const [days, setDays] = useState(scene.data.closedDays!);
  const now = useMemo(() => fallScene(scene, company, days), [scene, company, days]);
  return (
    <>
      <Show scene={now} />
      <Answer scene={now} />
      <label className="slider wide">
        <span className="small">How many days is it closed?</span>
        <input
          type="range"
          min={0}
          max={90}
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
        />
        <output>{days}</output>
      </label>
    </>
  );
}
