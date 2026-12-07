import type { Metadata } from 'next';
import type { CSSProperties, ReactNode } from 'react';
import localFont from 'next/font/local';
import '@joey/ui/styles.css';
import './globals.css';

const sofia = localFont({
  src: [
    { path: '../public/fonts/Sofia Pro Regular Az.otf', weight: '400', style: 'normal' },
    { path: '../public/fonts/Sofia Pro Medium Az.otf', weight: '500', style: 'normal' },
    { path: '../public/fonts/Sofia Pro Bold Az.otf', weight: '700', style: 'normal' },
  ],
  variable: '--jg-font-body',
  display: 'swap',
});

const display = localFont({
  src: '../../web/public/fonts/prototype-fredoka.ttf',
  variable: '--jg-font-logo',
  weight: '300 700',
  display: 'block',
  preload: true,
});

export const metadata: Metadata = {
  title: 'Joey Hou Gallery — Admin',
  description: 'Content admin for Joey Hou Gallery',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sofia.variable} ${display.variable}`}>
      <body
        style={
          {
            margin: 0,
            background: 'var(--jg-offwhite)',
            '--jg-font-display': 'var(--jg-font-body)',
          } as CSSProperties
        }
      >
        {children}
      </body>
    </html>
  );
}
