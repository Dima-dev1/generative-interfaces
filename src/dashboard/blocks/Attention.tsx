import { isList, isObject, isText } from '../shape.ts';
import type { AttentionData } from '../types.ts';
import styles from './lists.module.css';

export const isAttentionData = (data: unknown): data is AttentionData =>
  isObject(data) &&
  isList(
    data.items,
    (i) =>
      isObject(i) &&
      isText(i.title) &&
      isText(i.detail) &&
      (i.accounts === undefined ||
        isList(i.accounts, (a) => isObject(a) && isText(a.name) && isText(a.value))),
  );

export function Attention({ items }: AttentionData) {
  if (!items.length) return <p className={styles.detail}>Nothing needs attention.</p>;
  return (
    <ul className={styles.attention}>
      {items.map((item) => (
        <li key={item.title}>
          <h3>{item.title}</h3>
          <p className={styles.detail}>{item.detail}</p>
          {item.accounts && (
            <ol>
              {item.accounts.map((a) => (
                <li key={a.name} className={styles.row}>
                  <span>{a.name}</span>
                  <span>{a.value}</span>
                </li>
              ))}
            </ol>
          )}
        </li>
      ))}
    </ul>
  );
}
