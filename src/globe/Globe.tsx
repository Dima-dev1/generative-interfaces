import type { Scene } from '@/contracts/scene';
import { SHAPES } from '@/design/shapes';
import { LAND } from './land';
import { arc, BRISTOL, centreOf, closedPort, spot, type Frame } from './view';
import { greatCircle } from './unroll';

const DEG = 180 / Math.PI;

export function Globe({ scene, frame, turn }: { scene: Scene; frame: Frame; turn: number }) {
  const centre = centreOf(scene, turn);
  const closed = closedPort(scene);
  const dots = LAND.map((at) => spot(at, centre, frame))
    .map((p) => p && `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h0`)
    .join('');
  return (
    <g>
      <circle className="shape" {...frame} />
      <path className="shape" d={dots} style={{ strokeWidth: 3, opacity: 0.45 }} />
      {scene.data.items
        .filter((item) => item.id.startsWith('port:'))
        .map(({ id, at }) => {
          const stopped = id === closed;
          // A closed port has two ships waiting close to it.
          const ships = (stopped ? [0.06, 0.13] : [0.55]).flatMap((t) => {
            const [x, y, z] = greatCircle(at!, BRISTOL, t);
            const p = spot([Math.asin(y) * DEG, Math.atan2(x, z) * DEG], centre, frame);
            return p ? [{ t, p }] : [];
          });
          return (
            <g key={id}>
              <path
                className={`shape ${stopped ? 'problem' : ''}`}
                d={arc(at!, BRISTOL, centre, frame)}
              />
              {ships.map(({ t, p }) => (
                <g key={t} transform={`translate(${p[0]} ${p[1]}) scale(0.5) translate(-24 -24)`}>
                  <path className="shape" d={SHAPES.ship} />
                  {!stopped && <path className="shape quiet" d="M-4 36h-14M0 44h-10" />}
                </g>
              ))}
            </g>
          );
        })}
    </g>
  );
}
