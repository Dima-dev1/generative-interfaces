export const STATIONS = ['farm', 'port', 'ship', 'roastery', 'warehouse', 'cafes'] as const;

export type StationId = (typeof STATIONS)[number];
export type Pixel = [x: number, y: number];
export interface Size {
  width: number;
  height: number;
}

/** One row across the middle of the stage. The SVG and the canvas both draw from these. */
export function chainLayout({ width, height }: Size): Record<StationId, Pixel> {
  const step = width / STATIONS.length;
  return Object.fromEntries(
    STATIONS.map((id, i) => [id, [step * (i + 0.5), height / 2]]),
  ) as Record<StationId, Pixel>;
}
