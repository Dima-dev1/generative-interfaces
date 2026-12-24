import { redirect } from 'next/navigation';
import { match } from '../../answers/match.ts';
import { Refusal } from '../../stage/Refusal.tsx';

export default async function Ask({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  const asked = typeof q === 'string' ? q : '';
  const id = match(asked);
  if (id) redirect(`/q/${id}`);
  return <Refusal asked={asked} />;
}
