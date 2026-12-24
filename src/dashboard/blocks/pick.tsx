import Link from 'next/link';

/** Set on the block whose marks can be picked. */
export interface Selecting {
  picked?: string;
  /** Address of the screen narrowed to `id`, or of the whole screen without one. */
  href: (id?: string) => string;
}

export function Undo({ label, href }: { label: string; href: string }) {
  return (
    <p>
      Narrowed to {label}.{' '}
      <Link href={href} scroll={false}>
        Show all
      </Link>
    </p>
  );
}
