import Link from 'next/link';
import { formatTick, formatUnit, monthName, shortMonth } from '../../metrics/format.ts';
import { line, ticks } from '../scale.ts';
import { isList, isNumber, isObject, isText } from '../shape.ts';
import type { MonthsData } from '../types.ts';
import { Undo, type Selecting } from './pick.tsx';
import styles from './answers.module.css';

export const isMonthsData = (data: unknown): data is MonthsData =>
  isObject(data) &&
  isText(data.unit) &&
  isList(data.months, isText) &&
  data.months.length > 0 &&
  isList(data.series, (s) => isObject(s) && isText(s.name) && isList(s.values, isNumber)) &&
  isList(data.marks, (m) => isObject(m) && isText(m.month) && isText(m.title));

/** Amounts and counts are columns from zero; rates and scores are lines on their own range. */
export function Months({
  unit,
  months,
  series,
  marks,
  select,
}: MonthsData & { select?: Selecting }) {
  const columns = unit === 'money' || unit === 'count';
  const values = series.flatMap((s) => s.values);
  const least = Math.min(...values);
  const most = Math.max(...values);
  const spread = most - least || Math.abs(most) || 1;
  const axis = ticks(most, 4, unit === 'count');
  const low = columns ? Math.min(0, least) : least - spread * 0.2;
  const high = columns ? axis.at(-1)! : most + spread * 0.2;
  const at = (value: number) => (100 * (value - low)) / (high - low);
  const every = Math.ceil(months.length / 4);
  const shown = columns ? axis : [least, most];
  return (
    <>
      {series.length > 1 && (
        <p className={styles.key}>
          {series.map((s, i) => (
            <span key={s.name} data-series={i}>
              {s.name}
            </span>
          ))}
        </p>
      )}
      {select?.picked && <Undo label={monthName(select.picked)} href={select.href()} />}
      <div className={styles.plot}>
        {shown.map((tick) => (
          <span key={tick} className={styles.tick} style={{ bottom: `${at(tick)}%` }}>
            <span>{unit === 'money' ? formatTick(tick) : formatUnit(tick, unit)}</span>
          </span>
        ))}
        {!columns && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {series.map((s, i) => (
              <path
                key={s.name}
                data-series={i}
                // Points sit in the middle of their month's column.
                transform={`translate(${50 / months.length} 0) scale(${1 - 1 / months.length} 1)`}
                d={line(s.values, low, high)}
              />
            ))}
          </svg>
        )}
        <ul className={styles.months}>
          {months.map((month, m) => {
            const mark = marks.find((x) => x.month === month);
            const text = [
              monthName(month),
              ...series.map((s) => `${s.name} ${formatUnit(s.values[m], unit)}`),
              ...(mark ? [mark.title] : []),
            ];
            const inside = (
              <>
                {series.map((s, i) => (
                  <span
                    key={s.name}
                    data-series={i}
                    className={columns ? styles.column : styles.dot}
                    style={
                      columns
                        ? {
                            bottom: `${at(Math.min(0, s.values[m]))}%`,
                            height: `${(100 * Math.abs(s.values[m])) / (high - low)}%`,
                            left: `${10 + (80 * i) / series.length}%`,
                            width: `${80 / series.length}%`,
                          }
                        : {
                            bottom: `${at(s.values[m])}%`,
                            left: '50%',
                          }
                    }
                  />
                ))}
                <span className={styles.tip} data-side={m < months.length / 2 ? 'left' : 'right'}>
                  {text.map((part) => (
                    <span key={part}>{part}</span>
                  ))}
                </span>
              </>
            );
            const state = {
              className: styles.hit,
              'aria-label': text.join(', '),
              'data-marked': mark ? true : undefined,
              'data-picked': select?.picked === month || undefined,
            };
            return (
              <li key={month}>
                {select ? (
                  <Link {...state} href={select.href(month)} scroll={false} prefetch={false}>
                    {inside}
                  </Link>
                ) : (
                  <div {...state} role="img" tabIndex={0}>
                    {inside}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <p className={styles.xAxis}>
        {months.map((month, m) => (
          <span key={month}>{(months.length - 1 - m) % every ? '' : shortMonth(month)}</span>
        ))}
      </p>
      {marks.length > 0 && (
        <p className={styles.mark}>
          {marks.map((mark) => `${monthName(mark.month)}: ${mark.title}`).join(' · ')}
        </p>
      )}
    </>
  );
}
