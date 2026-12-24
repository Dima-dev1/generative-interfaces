import Link from 'next/link';
import { formatUnit } from '../../metrics/format.ts';
import { isList, isNumber, isObject, isText } from '../shape.ts';
import type { BarsData } from '../types.ts';
import { Undo, type Selecting } from './pick.tsx';
import styles from './answers.module.css';

export const isBarsData = (data: unknown): data is BarsData =>
  isObject(data) &&
  isText(data.unit) &&
  isList(data.items, (i) => isObject(i) && isText(i.id) && isText(i.label) && isNumber(i.value));

export function Bars({
  unit,
  items,
  current,
  previous,
  select,
}: BarsData & { select?: Selecting }) {
  const max = Math.max(...items.flatMap((i) => [i.value, i.previous ?? 0])) || 1;
  const picked = items.find((i) => i.id === select?.picked);
  return (
    <>
      {previous && (
        <p className={styles.key}>
          <span data-series={0}>{current}</span>
          <span data-series={1}>{previous}</span>
        </p>
      )}
      {picked && <Undo label={picked.label} href={select!.href()} />}
      <ul className={styles.bars}>
        {items.map((item) => {
          const value = formatUnit(item.value, unit);
          const before = item.previous === undefined ? undefined : formatUnit(item.previous, unit);
          const label = `${item.label}: ${value}${before ? `, ${previous} ${before}` : ''}`;
          const inside = (
            <>
              <span className={styles.row}>
                <span>{item.label}</span>
                <strong>{value}</strong>
              </span>
              <span
                className={styles.bar}
                data-series={0}
                style={{ width: `${(100 * Math.max(0, item.value)) / max}%` }}
              />
              {before && (
                <>
                  <span
                    className={styles.bar}
                    data-series={1}
                    style={{ width: `${(100 * Math.max(0, item.previous!)) / max}%` }}
                  />
                  <small>
                    {previous} {before}
                  </small>
                </>
              )}
            </>
          );
          const state = {
            className: styles.item,
            title: label,
            'data-picked': item.id === select?.picked || undefined,
          };
          return (
            <li key={item.id}>
              {select ? (
                <Link {...state} href={select.href(item.id)} scroll={false}>
                  {inside}
                </Link>
              ) : (
                <div {...state} tabIndex={0}>
                  {inside}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
