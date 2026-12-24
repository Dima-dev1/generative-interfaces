import { wobble } from '../design/shapes.ts';
import { chainLayout, type Pixel, type Size, STATIONS } from './chain.ts';
import { shown } from './chain-travel.ts';

interface Props {
  size: Size;
  p: number;
  /** Moving route samples, while it travels. */
  route?: Pixel[];
  /** Index of the first station the beans no longer reach, or -1. */
  gap: number;
}

export function ChainLine({ size, p, route, gap }: Props) {
  const stations = chainLayout(size);
  const at = STATIONS.map((id) => stations[id]);
  const { drawn } = shown(p);
  const whole = gap < 1;
  // The red gap: the line stops short, leaves a hole and goes on broken.
  const [x, y] = at[whole ? 0 : gap - 1];
  const step = at[1][0] - at[0][0];
  const good = whole ? at : [...at.slice(0, gap), [x + step * 0.35, y] as Pixel];
  return (
    <g>
      {route && (
        <path
          className="shape link"
          d={`M${route.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join('L')}`}
          opacity={1 - drawn}
        />
      )}
      <path className="shape link" d={wobble(good, 20)} opacity={drawn} />
      {!whole && (
        <path
          className="shape link problem"
          d={wobble([[x + step * 0.65, y], ...at.slice(gap)], 21)}
          opacity={drawn}
        />
      )}
    </g>
  );
}
