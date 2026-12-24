'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { MAIN_SUGGESTIONS, prepared } from '../answers/list.ts';
import { match } from '../answers/match.ts';
import styles from './ask.module.css';
import { address } from './slug.ts';

const textOf = (id: string) => prepared.find((q) => q.id === id)!.text;

function Questions({ ids }: { ids: string[] }) {
  return (
    <ul className={styles.questions}>
      {ids.map((id) => (
        <li key={id}>
          <Link href={address(textOf(id))}>{textOf(id)}</Link>
        </li>
      ))}
    </ul>
  );
}

export function Ask() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [nearest, setNearest] = useState<string[]>();
  const ids = prepared.map((q) => q.id);

  return (
    <div className={styles.ask}>
      <form
        role="search"
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim()) return;
          const found = match(text);
          if (found.id) router.push(address(textOf(found.id)));
          setNearest(found.id ? undefined : found.nearest);
        }}
      >
        <input
          aria-label="Ask a question"
          placeholder="Ask a question about the business"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setNearest(undefined);
          }}
        />
        <button type="submit">Ask</button>
      </form>
      <div aria-live="polite">
        {nearest && (
          <div className={styles.refusal}>
            <p>
              <strong>I can&apos;t answer that yet.</strong> The nearest questions I can answer:
            </p>
            <Questions ids={nearest} />
          </div>
        )}
      </div>
      {!nearest && <Questions ids={ids.slice(0, MAIN_SUGGESTIONS)} />}
      <details className={styles.more}>
        <summary>{ids.length - MAIN_SUGGESTIONS} more questions</summary>
        <Questions ids={ids.slice(MAIN_SUGGESTIONS)} />
      </details>
      <p className={styles.honest}>
        These layouts are prepared for these questions. Choosing them with AI comes next.
      </p>
    </div>
  );
}
