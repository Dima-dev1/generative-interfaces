import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/instrument-sans';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BEAN, FLAME } from '../design/logo.ts';
import { Stage } from '../stage/Stage.tsx';
import { ThemeSwitch } from '../stage/ThemeSwitch.tsx';
import './globals.css';

export const metadata: Metadata = { title: 'Emberly' };

const mark = (
  <svg width="32" height="32" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="var(--ember)" d={FLAME} />
    <path fill="none" stroke="var(--bg)" strokeWidth="3" strokeLinecap="round" d={BEAN} />
  </svg>
);

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Stage>
          <div className="wide">
            <Link className="logo" href="/">
              {mark} Emberly
            </Link>
            <ThemeSwitch />
            {children}
          </div>
        </Stage>
        <div className="narrow">
          {mark}
          <p>Emberly needs a wider screen. Please open it on a laptop or desktop.</p>
        </div>
      </body>
    </html>
  );
}
