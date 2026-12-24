import Link from 'next/link';
import type { Scene } from '../contracts/scene.ts';

export function Answer({ scene }: { scene: Scene }) {
  const { template, slots } = scene.sentence;
  return (
    <main className="words">
      <h1>{scene.question}</h1>
      <p className="sentence">
        {template.split(/\{(\w+)\}/).map((part, i) => {
          if (i % 2 === 0) return part;
          const slot = slots[part];
          return slot.number ? <b key={i}>{slot.text}</b> : slot.text;
        })}
      </p>
      <ul className="facts">
        {scene.facts.map((f) => (
          <li key={f.label}>
            <strong>{f.value}</strong>
            <span className="small">{f.label}</span>
          </li>
        ))}
      </ul>
      <p className="small">{scene.source}</p>
      <ul className="follow bottom">
        {scene.followUps.map((f) => (
          <li key={f.to}>
            <Link href={`/q/${f.to}`}>{f.label}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
