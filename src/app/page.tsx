import { Dashboard } from '@/dashboard/Dashboard';
import type { Layout } from '@/dashboard/types';
import styles from './page.module.css';

const layout: Layout = [
  { type: 'metric', title: 'Annual recurring revenue', source: 'arr-current', size: 'small' },
];

export default function Home() {
  return (
    <main className={styles.page}>
      <h1>Norvane</h1>
      <Dashboard layout={layout} />
    </main>
  );
}
