import { isList, isObject, isText } from '../shape.ts';
import type { ListData } from '../types.ts';
import styles from './answers.module.css';

export const isListData = (data: unknown): data is ListData =>
  isObject(data) && isList(data.columns, isText) && isList(data.rows, (row) => isList(row, isText));

export function List({ columns, rows, note }: ListData) {
  return (
    <>
      {note && <p className={styles.note}>{note}</p>}
      <div className={styles.scroll} tabIndex={0}>
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className={styles.note}>Nothing to show.</p>}
      </div>
    </>
  );
}
