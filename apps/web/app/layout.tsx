import { cookies } from 'next/headers';
import type { Metadata, Viewport } from 'next';
import { SEED_CONTENT } from '@joey/content';
import { getSiteContent } from '@joey/content/server';
import { SiteChrome } from '@/components/chrome';
import { journalChineseBody, journalChineseDisplay, journalLatinDisplay, marioLatin, sofiaPro } from './fonts';
import '@joey/ui/styles.css';
import './globals.css';

const meta = SEED_CONTENT.chrome.metadata;

export const metadata: Metadata = {
  metadataBase: new URL(meta.url),
  title: meta.title,
  description: meta.description,
  keywords: meta.keywords,
  authors: [{ name: 'Joey Hou' }],
  creator: 'Joey Hou',
  publisher: 'Joey Hou',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'zh_CN',
    url: meta.url,
    siteName: meta.siteName,
    title: meta.title,
    description: meta.description,
    images: [{ url: '/favicon.png', width: 1200, height: 630, alt: meta.siteName }],
  },
  twitter: {
    card: 'summary_large_image',
    site: meta.twitterHandle,
    creator: meta.twitterHandle,
    title: meta.title,
    description: meta.description,
    images: ['/favicon.png'],
  },
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/icon.png',
  },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#2B91E1',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getSiteContent();
  const locale = cookies().get('jg-lang')?.value === 'zh' ? 'zh' : 'en';
  return (
    <html
      lang={locale === 'zh' ? 'zh-CN' : 'en'}
      className={`${sofiaPro.variable} ${journalLatinDisplay.variable} ${marioLatin.variable} ${journalChineseDisplay.variable} ${journalChineseBody.variable}`}
      style={{
        ['--jg-font-body' as never]: 'var(--jg-font-sofia), var(--jg-font-zh-body)',
        /* Keep Latin lettering; use the Journal's display face for Chinese glyphs. */
        ['--jg-font-display' as never]: 'var(--jg-font-mario), var(--jg-font-zh-display)',
      }}
    >
      <body>
        <SiteChrome initialLocale={locale} chrome={content.chrome} categories={content.categories}>{children}</SiteChrome>
      </body>
    </html>
  );
}
