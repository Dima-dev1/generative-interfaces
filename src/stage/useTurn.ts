'use client';
import { useEffect, useState } from 'react';

/** A slow sway in degrees of longitude, so the lit place never leaves our side. */
export function useTurn(on: boolean): number {
  const [ticks, setTicks] = useState(0);
  useEffect(() => {
    if (!on) return;
    const timer = setInterval(() => setTicks((t) => t + 1), 200);
    return () => clearInterval(timer);
  }, [on]);
  return on ? 12 * Math.sin((ticks / 300) * 2 * Math.PI) : 0;
}
