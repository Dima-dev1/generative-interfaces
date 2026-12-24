import Link from 'next/link';
import { notFound } from 'next/navigation';
import { followUps, pickIds, prepared, screens, sentence } from '@/answers';
import { Dashboard } from '@/dashboard/Dashboard';
import { Ask } from './Ask';
import styles from './ask.module.css';
import { Shell } from './Shell';
import { address, slug } from './slug';

const find = (question: string) => prepared.find((q) => slug(q.text) === question);

export const questionParams = () => prepared.map((q) => ({ question: slug(q.text) }));

export const pickParams = () =>
  prepared.flatMap((q) => pickIds(q.id).map((pick) => ({ question: slug(q.text), pick })));

export function Answer({ question, pick }: { question: string; pick?: string }) {
  const found = find(question);
  const picked = pick === undefined ? undefined : decodeURIComponent(pick);
  if (!found || (picked !== undefined && !pickIds(found.id).includes(picked))) notFound();
  const screen = screens.find((s) => s.id === found.id)!;
  const href = (id?: string) =>
    id ? `${address(found.text)}/${encodeURIComponent(id)}` : address(found.text);
  return (
    <Shell>
      <Ask key={`${found.id}/${picked}`} />
      <div className={styles.answer}>
        <p>
          <Link href="/">Back to the Management dashboard</Link>
        </p>
        <h1>{found.text}</h1>
        <p className={styles.sentence}>{sentence(found.id)}</p>
      </div>
      <Dashboard layout={screen.blocks} select={{ picked, href }} />
      <nav className={styles.next} aria-label="Follow-up questions">
        <h2>Ask next</h2>
        <ul className={styles.questions}>
          {followUps[found.id].map((id) => {
            const next = prepared.find((q) => q.id === id)!;
            return (
              <li key={id}>
                <Link href={address(next.text)}>{next.text}</Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </Shell>
  );
}
