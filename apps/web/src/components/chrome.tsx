'use client';

/* Site chrome — sticky SiteNav + brown SiteFooter from @joey/ui, fed by
   content.chrome and the language context. The nav's EN/中文 pill toggle
   switches the whole site; the footer carries the 4 social links. */

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { collectionPalette, SiteFooter, SiteLogo, SiteNav, type NavItem } from '@joey/ui';
import { SECTIONS, type ChromeContent, type SectionMeta, type SectionSlug, type Locale, type SocialLink } from '@joey/content';
import { LanguageProvider, useLocale } from '@/i18n';

/* ---------- minimal brand glyphs for the footer socials ---------- */

function LinkedInGlyph() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
    </svg>
  );
}

function FacebookGlyph() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 12.07C24 5.45 18.63 0 12 0S0 5.45 0 12.07c0 5.99 4.39 10.95 10.13 11.85v-8.38H7.08v-3.47h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.68.24 2.68.24v2.95h-1.51c-1.49 0-1.96.92-1.96 1.87v2.25h3.33l-.53 3.47h-2.8v8.38C19.61 23.02 24 18.06 24 12.07z" />
    </svg>
  );
}

function InstagramGlyph() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5.5" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="17.3" cy="6.7" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function GitHubGlyph() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.63-5.49 5.92.43.38.82 1.11.82 2.24v3.32c0 .32.21.7.82.58A12 12 0 0 0 12 .3z" />
    </svg>
  );
}

const SOCIAL_GLYPHS: Record<SocialLink['id'], () => React.ReactElement> = {
  linkedin: LinkedInGlyph,
  facebook: FacebookGlyph,
  instagram: InstagramGlyph,
  github: GitHubGlyph,
};

/* ---------- inner chrome (needs the provider above it) ---------- */

function ChromeInner({ chrome, categories, children }: { chrome: ChromeContent; categories: SectionMeta[]; children: React.ReactNode }) {
  const { locale, setLocale, t } = useLocale();
  const pathname = usePathname();
  const router = useRouter();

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

  const socials = (
    <span className="jg-footer-social-links">
      {chrome.footer.socials.map((s) => {
        const Glyph = SOCIAL_GLYPHS[s.id];
        return (
          <a
            key={s.id}
            href={s.href}
            target="_blank"
            rel="noreferrer"
            className="jg-icon-btn"
            aria-label={s.id}
            title={s.id}
          >
            <Glyph />
          </a>
        );
      })}
    </span>
  );

  return (
    <>
      <SiteNav
        onNavigate={(href) => router.push(href)}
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
        items={[
          { href: 'https://joeyhou.studio/', label: locale === 'zh' ? 'Joey Hou’s Studio · 游戏音乐乐谱' : 'Joey Hou’s Studio · Video game sheet music' },
          { href: 'https://projectyoshis.com/', label: 'Project Yoshi’s' },
        ]}
        socials={socials}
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
      <ChromeInner chrome={chrome} categories={categories}>{children}</ChromeInner>
    </LanguageProvider>
  );
}
