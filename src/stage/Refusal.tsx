import Link from 'next/link';
import { nearest } from '../answers/match.ts';
import { ASKED } from '../answers/questions.ts';
import { AskBox } from './AskBox.tsx';

export function Refusal({ asked }: { asked: string }) {
  return (
    <main className="words">
      <h1>I can’t answer that yet</h1>
      <p className="small">The nearest questions I can answer:</p>
      <ul className="follow">
        {nearest(asked).map((id) => (
          <li key={id}>
            <Link href={`/q/${id}`}>{ASKED[id]}</Link>
          </li>
        ))}
      </ul>
      <AskBox />
    </main>
  );
}
