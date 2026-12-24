import { format, monthName, shortMonth } from '../../metrics/format.ts';
import { across, line, ticks } from '../scale.ts';
import { isList, isNumber, isObject, isText } from '../shape.ts';
import type { TrendData } from '../types.ts';
import styles from './charts.module.css';

export const isTrendData = (data: unknown): data is TrendData =>
  isObject(data) &&
  isList(data.points, (p) => isObject(p) && isText(p.month) && isNumber(p.value)) &&
  data.points.length > 1 &&
  isList(data.events, (e) => isObject(e) && isText(e.month) && isText(e.title));

/** The narrowest plot the labels must fit, and a generous width per character, in pixels. */
const PLOT = 520;
const CHARACTER = 7;

/** Places each event label in a row (0 is nearest the plot) where no label or marker crosses it. */
export function placeEvents({ points, events }: TrendData) {
  const placed: { title: string; month: string; x: number; row: number }[] = [];
  const marked = events
    .map((e) => ({ ...e, index: points.findIndex((p) => p.month === e.month) }))
    .filter((e) => e.index >= 0)
    .sort((a, b) => b.index - a.index);
  for (const { title, month, index } of marked) {
    const x = across(index, points.length);
    const end = x + (100 * CHARACTER * (title.length + 1)) / PLOT;
    const row = Math.max(-1, ...placed.filter((p) => p.x < end).map((p) => p.row)) + 1;
    placed.push({ title, month, x, row });
  }
  return placed.reverse();
}

export function Trend(data: TrendData) {
  const { points } = data;
  const values = points.map((p) => p.value);
  const axis = ticks(Math.max(...values));
  const top = axis.at(-1)!;
  const events = placeEvents(data);
  const rows = Math.max(0, ...events.map((e) => e.row + 1));
  const at = (value: number) => `${100 - (100 * value) / top}%`;
  const labelled = points
    .map((p, i) => ({ ...p, i }))
    .filter((p) => p.i === points.length - 1 || p.month.endsWith(points.at(-1)!.month.slice(4)));
  return (
    <>
      <div className={styles.chart} style={{ paddingTop: `${rows + 0.5}rem` }}>
        <div className={styles.plot} role="img" aria-label="Annual recurring revenue by month">
          {axis.map((tick) => (
            <span key={tick} className={styles.grid} style={{ top: at(tick) }}>
              <span className={styles.yTick}>{format(tick, 'money')}</span>
            </span>
          ))}
          {events.map((e) => (
            <span
              key={e.month}
              className={styles.event}
              style={{
                left: `${e.x}%`,
                top: `${-(e.row + 1.25)}rem`,
                // The marker stops short of the data line.
                bottom: `calc(${(100 * (points.find((p) => p.month === e.month)?.value ?? 0)) / top}% + 0.5rem)`,
              }}
              title={`${e.title}, ${monthName(e.month)}`}
            >
              {e.title}
            </span>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className={styles.current} d={line(values, 0, top)} />
          </svg>
          {labelled.map((p) => (
            <span
              key={p.month}
              className={styles.point}
              style={{ left: `${across(p.i, points.length)}%`, top: at(p.value) }}
            >
              <span>{format(p.value, 'money')}</span>
            </span>
          ))}
        </div>
        <div className={styles.xAxis}>
          {points.map((p, i) =>
            i % 12 === (points.length - 1) % 12 ? (
              <span key={p.month} style={{ left: `${across(i, points.length)}%` }}>
                {shortMonth(p.month)}
              </span>
            ) : null,
          )}
        </div>
      </div>
      <details className={styles.details}>
        <summary>All monthly values</summary>
        <div className={styles.scroll} tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">ARR</th>
                <th scope="col">Event</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.month}>
                  <th scope="row">{monthName(p.month)}</th>
                  <td>{format(p.value, 'money')}</td>
                  <td>{data.events.find((e) => e.month === p.month)?.title}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
