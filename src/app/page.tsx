import { Dashboard } from '@/dashboard/Dashboard';
import { headline } from '@/dashboard/registry';
import type { Layout } from '@/dashboard/types';
import { monthName } from '@/metrics/format';
import { Ask } from './Ask';
import { Shell } from './Shell';
import styles from './shell.module.css';

const layout: Layout = [
  { type: 'figures', title: 'Headline figures', source: 'headlines', size: 'full' },
  {
    type: 'trend',
    title: 'Annual recurring revenue, 48 months',
    source: 'arr-history',
    size: 'two-thirds',
  },
  { type: 'attention', title: 'Needs attention', source: 'attention', size: 'third' },
  {
    type: 'years',
    title: 'Revenue, year against year',
    source: 'revenue-by-year',
    size: 'full',
  },
  { type: 'breakdown', title: 'Revenue by plan', source: 'revenue-by-plan', size: 'medium' },
  { type: 'breakdown', title: 'Revenue by region', source: 'revenue-by-region', size: 'medium' },
];

export default function Home() {
  const { month, sentence } = headline();
  return (
    <Shell current="Management">
      <header className={styles.header}>
        <h1>Management</h1>
        <p className={styles.month}>{monthName(month)}</p>
        <p className={styles.sentence}>{sentence}</p>
      </header>
      <Ask />
      <Dashboard layout={layout} />
    </Shell>
  );
}
