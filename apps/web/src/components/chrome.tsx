'use client';

/* Site chrome — sticky SiteNav + brown SiteFooter from @joey/ui, fed by
   content.chrome and the language context. The nav's EN/中文 pill toggle
   switches the whole site; the footer links back to the website directory. */

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { collectionPalette, SiteFooter, SiteLogo, SiteNav, type NavItem } from '@joey/ui';
import { SECTIONS, type ChromeContent, type SectionMeta, type SectionSlug, type Locale } from '@joey/content';
import { NavigationProvider, useSiteNavigation } from '@/components/navigation';
import { LanguageProvider, useLocale } from '@/i18n';

/* ---------- inner chrome (needs the provider above it) ---------- */

function ChromeInner({ chrome, categories, children }: { chrome: ChromeContent; categories: SectionMeta[]; children: React.ReactNode }) {
  const { locale, setLocale, t } = useLocale();
  const pathname = usePathname();
  const navigate = useSiteNavigation();

  const navItems: NavItem[] = [
    { href: '/', label: t(chrome.nav.home), active: pathname === '/', color: '#FFDB16', ink: '#FFFFFF' },
    ...categories.map((s) => ({
      href: s.path,
      label: t(chrome.nav.sections[s.slug as SectionSlug] ?? s.title),
      active: pathname === s.path,
      color: collectionPalette(s.slug, s.palette).bottom,
      ink: '#FFFFFF',
    })),
  ];


  return (
    <>
      <SiteNav
        onNavigate={navigate}
        items={navItems}
        locale={locale}
        onLocaleChange={setLocale}
        logo={<SiteLogo href="/" locale={locale} />}
      />
      <main>{children}</main>
      <SiteFooter
        locale={locale}
        logo={<SiteLogo invert locale={locale} href="/" />}
        note={t(chrome.footer.madeBy)}
        copyright={`© ${new Date().getFullYear()} Joey Hou`}
      />
    </>
  );
}

export function SiteChrome({
  chrome,
  categories = SECTIONS,
  initialLocale = 'en',
  children,
}: {
  chrome: ChromeContent;
  categories?: SectionMeta[];
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider initialLocale={initialLocale}>
      <NavigationProvider>
        <ChromeInner chrome={chrome} categories={categories}>{children}</ChromeInner>
      </NavigationProvider>
    </LanguageProvider>
  );
}
