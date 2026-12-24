import Link from 'next/link';
import { home } from '../answers/home.ts';
import { SUGGESTIONS } from '../answers/questions.ts';
import { AskBox } from '../stage/AskBox.tsx';
import { Show } from '../stage/Stage.tsx';

export default function Home() {
  return (
    <main className="words">
      <Show scene={home} />
      <h1>{home.question}</h1>
      <AskBox />
      <ul className="follow suggest">
        {SUGGESTIONS.map((s) => (
          <li key={s.to}>
            <Link href={`/q/${s.to}`}>{s.text}</Link>
          </li>
        ))}
      </ul>
      <p className="small bottom">Emberly is made up.</p>
    </main>
  );
}
