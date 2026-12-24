import { format, formatChange } from '../../metrics/format.ts';
import { isList, isNumber, isObject, isText } from '../shape.ts';
import type { BreakdownData } from '../types.ts';
import styles from './lists.module.css';

export const isBreakdownData = (data: unknown): data is BreakdownData =>
  isObject(data) &&
  isText(data.current) &&
  isText(data.previous) &&
  isList(
    data.segments,
    (s) => isObject(s) && isText(s.name) && isNumber(s.current) && isNumber(s.previous),
  );

export function Breakdown({ current, previous, segments }: BreakdownData) {
  const max = Math.max(1, ...segments.flatMap((s) => [s.current, s.previous]));
  return (
    <>
      <p className={styles.key}>
        <span className={styles.nowKey}>{current} (teal)</span> against{' '}
        <span className={styles.thenKey}>{previous} (grey)</span>
      </p>
      <ul className={styles.segments}>
        {segments.map((s) => (
          <li key={s.name}>
            <p className={styles.row}>
              <span>{s.name}</span>
              <strong>{format(s.current, 'money')}</strong>
            </p>
            <svg className={styles.bars} aria-hidden="true">
              <rect className={styles.now} width={`${(100 * s.current) / max}%`} height="6" />
              <rect
                className={styles.then}
                width={`${(100 * s.previous) / max}%`}
                height="4"
                y="8"
              />
            </svg>
            <p className={styles.row}>
              <span>
                {previous} {format(s.previous, 'money')}
              </span>
              {s.previous > 0 && (
                <span data-tone={s.current < s.previous ? 'bad' : 'good'}>
                  {formatChange((s.current - s.previous) / s.previous, 'ratio')} in {current}
                </span>
              )}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
