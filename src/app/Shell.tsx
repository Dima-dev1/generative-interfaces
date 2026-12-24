import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './shell.module.css';

const coming = ['Finance', 'Sales', 'Support', 'Marketing'];

export function Shell({ current, children }: { current?: 'Management'; children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <div className={styles.sidebar}>
        <p className={styles.wordmark}>Norvane</p>
        <nav aria-label="Departments">
          <ul>
            <li>
              <Link href="/" className={styles.link} aria-current={current && 'page'}>
                Management
              </Link>
            </li>
            {coming.map((name) => (
              <li key={name} className={styles.coming}>
                {name}
                <small>Coming soon</small>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
