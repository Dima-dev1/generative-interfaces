import { format } from '../../metrics/format.ts';
import { line } from '../scale.ts';
import { isList, isNumber, isObject, isText } from '../shape.ts';
import type { FiguresData } from '../types.ts';
import styles from './figures.module.css';

const isFigure = (f: unknown) =>
  isObject(f) &&
  isText(f.id) &&
  isText(f.label) &&
  isNumber(f.value) &&
  ['money', 'count', 'percent'].includes(f.format as string) &&
  isList(f.history, isNumber) &&
  isList(f.changes, (c) => isObject(c) && isText(c.against) && isText(c.text) && isText(c.tone));

export const isFiguresData = (data: unknown): data is FiguresData =>
  isObject(data) && isList(data.figures, isFigure);

export function Figures({ figures }: FiguresData) {
  return (
    <ul className={styles.strip}>
      {figures.map((f) => (
        <li key={f.id} className={styles.figure}>
          <h3 className={styles.label}>{f.label}</h3>
          <p className={styles.value}>{format(f.value, f.format)}</p>
          <ul className={styles.changes}>
            {f.changes.map((c) => (
              <li key={c.against}>
                <span data-tone={c.tone}>{c.text}</span> vs {c.against}
              </li>
            ))}
          </ul>
          <p className={styles.note}>{f.note ?? '\u00a0'}</p>
          <svg
            className={styles.spark}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            role="img"
            aria-label={`${f.label}, last ${f.history.length} months: from ${format(f.history[0], f.format)} to ${format(f.value, f.format)}`}
          >
            <path d={line(f.history, Math.min(...f.history), Math.max(...f.history))} />
          </svg>
        </li>
      ))}
    </ul>
  );
}
