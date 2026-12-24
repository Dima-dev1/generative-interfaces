import Link from 'next/link';
import { Shell } from './Shell';
import styles from './shell.module.css';

export default function NotFound() {
  return (
    <Shell>
      <header className={styles.header}>
        <h1>Page not found</h1>
        <p className={styles.sentence}>There is nothing at this address.</p>
      </header>
      <Link href="/">Go to the Management dashboard</Link>
    </Shell>
  );
}
