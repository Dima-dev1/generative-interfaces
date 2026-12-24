import type { Metadata } from 'next';
import { IBM_Plex_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

// Downloaded when the app is built and served from this site.
const font = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font',
});

export const metadata: Metadata = { title: 'Norvane' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>
        <div className="wide">{children}</div>
        <div className="narrow">
          <h1>Norvane</h1>
          <p>Please use a wider screen. The dashboard needs a window at least 1024 pixels wide.</p>
        </div>
      </body>
    </html>
  );
}
