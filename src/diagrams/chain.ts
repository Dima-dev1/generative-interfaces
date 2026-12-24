export const STATIONS = ['farm', 'port', 'ship', 'roastery', 'warehouse', 'cafes'] as const;

export type StationId = (typeof STATIONS)[number];
export type Pixel = [x: number, y: number];
export interface Size {
  width: number;
  height: number;
}

/** One row right of the words, which take the left third. The line and the stations use it. */
export function chainLayout({ width, height }: Size): Record<StationId, Pixel> {
  const left = width / 3 + 32;
  const step = (width - 32 - left) / STATIONS.length;
  return Object.fromEntries(
    STATIONS.map((id, i) => [id, [left + step * (i + 0.5), height / 2]]),
  ) as Record<StationId, Pixel>;
}
