import { format, formatTick } from '../../metrics/format.ts';
import { across, line, ticks } from '../scale.ts';
import { isList, isNumber, isObject, isText } from '../shape.ts';
import type { YearsData } from '../types.ts';
import styles from './charts.module.css';

const MONTHS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

export const isYearsData = (data: unknown): data is YearsData =>
  isObject(data) &&
  isList(data.years, (y) => isObject(y) && isText(y.label) && isList(y.values, isNumber)) &&
  data.years.length > 0;

export function Years({ years }: YearsData) {
  const axis = ticks(Math.max(...years.flatMap((y) => y.values)));
  const top = axis.at(-1)!;
  const at = (value: number) => 100 - (100 * value) / top;
  // 0 is the current year; higher ages are drawn greyer.
  const age = (i: number) => Math.min(3, years.length - 1 - i);
  // End labels are pushed apart so that they never overlap.
  const ends = years
    .map((y, i) => ({ label: y.label, age: age(i), y: at(y.values.at(-1)!) }))
    .sort((a, b) => b.y - a.y)
    .reduce<{ label: string; age: number; y: number }[]>(
      (done, end) => [...done, { ...end, y: Math.min(end.y, (done.at(-1)?.y ?? 108) - 8) }],
      [],
    );
  return (
    <>
      <p className={styles.caption}>Financial years run December to November.</p>
      <div className={`${styles.chart} ${styles.years}`}>
        <div className={styles.plot} role="img" aria-label="Monthly revenue by financial year">
          {axis.map((tick) => (
            <span key={tick} className={styles.grid} style={{ top: `${at(tick)}%` }}>
              <span className={styles.yTick}>{formatTick(tick)}</span>
            </span>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {years.map((y, i) => (
              <path
                key={y.label}
                className={styles.year}
                data-age={age(i)}
                d={line(y.values, 0, top)}
              />
            ))}
          </svg>
          {ends.map((end) => (
            <span
              key={end.label}
              className={styles.end}
              data-age={end.age}
              style={{ top: `${end.y}%` }}
            >
              {end.label}
            </span>
          ))}
        </div>
        <div className={styles.xAxis}>
          {MONTHS.map((month, i) => (
            <span key={month} style={{ left: `${across(i, MONTHS.length)}%` }}>
              {month}
            </span>
          ))}
        </div>
      </div>
      <dl className={styles.totals}>
        {years.map((y) => (
          <div key={y.label}>
            <dt>{y.label} total</dt>
            <dd>
              {format(
                y.values.reduce((a, b) => a + b, 0),
                'money',
              )}
            </dd>
          </div>
        ))}
      </dl>
      <details className={styles.details}>
        <summary>All monthly values</summary>
        <div className={styles.scroll} tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Month</th>
                {years.map((y) => (
                  <th key={y.label} scope="col">
                    {y.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MONTHS.map((month, i) => (
                <tr key={month}>
                  <th scope="row">{month}</th>
                  {years.map((y) => (
                    <td key={y.label}>{format(y.values[i] ?? 0, 'money')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
