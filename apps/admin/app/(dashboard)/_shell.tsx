'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BODY,
  BookSvg,
  Btn,
  C,
  ChevronSvg,
  Chip,
  CloseSvg,
  ControllerSvg,
  ExternalSvg,
  FileSvg,
  FrameSvg,
  HomeSvg,
  IconBtn,
  LoadingDots,
  MenuSvg,
  PaletteSvg,
  SiteLogo,
  YoutubeSvg,
  cx,
} from '@joey/ui';
import type { IconProps } from '@joey/ui';
import { SECTIONS } from '@joey/content';
import type { SectionSlug, SectionMeta } from '@joey/content';

export const SECTION_ICONS: Record<SectionSlug, React.ComponentType<IconProps>> = {
  apps: ControllerSvg,
  arts: PaletteSvg,
  handbooks: BookSvg,
  posters: FrameSvg,
  reports: FileSvg,
  videos: YoutubeSvg,
  websites: ExternalSvg,
};

const HUE_COLORS = { red: C.red, yellow: C.yellow, blue: C.blue, green: C.green } as const;

export function SectionIconChip({ slug, size = 40 }: { slug: string; size?: number }) {
  const meta = SECTIONS.find((s) => s.slug === slug);
  const hue = meta ? HUE_COLORS[meta.hue] : C.gray;
  const Icon = SECTION_ICONS[slug as SectionSlug] ?? FrameSvg;
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        flex: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        background: hue,
        border: `2.5px solid ${C.brown}`,
        color: meta?.hue === 'yellow' ? C.brown : '#FFFFFF',
      }}
    >
      <Icon size={size * 0.55} />
    </span>
  );
}

function LogoutSvg({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14 4H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M10 12h10M16 8l4 4-4 4" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [categories, setCategories] = useState<SectionMeta[]>(SECTIONS);
  useEffect(() => {
    fetch('/admin/api/admin/content').then((r) => r.ok ? r.json() : null).then((data) => { if (data?.categories) setCategories(data.categories); }).catch(() => {});
  }, [pathname]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [contentOpen, setContentOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/admin/api/admin/auth', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) {
          router.replace('/login');
        } else if (!cancelled) {
          setChecking(false);
        }
      })
      .catch(() => router.replace('/login'));
    return () => {
      cancelled = true;
    };
  }, [router]);

  // Close menus whenever the route changes
  useEffect(() => {
    setMenuOpen(false);
    setContentOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/admin/api/admin/auth', { method: 'DELETE' }).catch(() => undefined);
    router.replace('/login');
  };

  if (checking) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.offwhite }}>
        <LoadingDots label="Checking access" size={10} />
      </div>
    );
  }

  const linkCls = (active: boolean) => cx('adm-nav-link', active && 'adm-nav-link-active');
  const contentActive = pathname.startsWith('/content');

  const mobileLinks = (
    <>
      <Link href="/" className={linkCls(pathname === '/')} style={{ display: 'block' }}>
        Dashboard
      </Link>
      <Link href="/content/home" className={linkCls(pathname === '/content/home')} style={{ display: 'block' }}>
        Home page
      </Link>
      {categories.map((s) => (
        <Link
          key={s.slug}
          href={`/content/${s.slug}`}
          className={linkCls(pathname === `/content/${s.slug}`)}
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          {s.title.en} <span style={{ fontWeight: 600, opacity: 0.6, fontSize: 12 }}>{s.title.zh}</span>
        </Link>
      ))}
      <Link href="/typography" className={linkCls(pathname === '/typography')} style={{ display: 'block' }}>
        Typography
      </Link>
      <Link href="/media" className={linkCls(pathname === '/media')} style={{ display: 'block' }}>
        Media
      </Link>
      <Link href="/settings" className={linkCls(pathname === '/settings')} style={{ display: 'block' }}>
        Settings
      </Link>
    </>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: C.offwhite, fontFamily: BODY }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 1200,
          background: 'rgba(255,255,255,0.88)',
          backdropFilter: 'blur(14px) saturate(1.5)',
          WebkitBackdropFilter: 'blur(14px) saturate(1.5)',
          borderBottom: `3px solid ${C.brown}`,
        }}
      >
        <div
          style={{
            maxWidth: 1080,
            margin: '0 auto',
            padding: '0 16px',
            height: 62,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <SiteLogo size="sm" href="/admin" />
            <Chip tone="red">ADMIN</Chip>
          </div>

          {/* Desktop nav */}
          <nav className="adm-shell-desktop" aria-label="Admin">
            <Link href="/" className={linkCls(pathname === '/')}>
              Dashboard
            </Link>
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className={linkCls(contentActive)}
                onClick={() => setContentOpen((v) => !v)}
                aria-expanded={contentOpen}
                aria-haspopup="true"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                Content
                <ChevronSvg size={12} strokeWidth={3.2} style={{ transform: contentOpen ? 'rotate(180deg)' : undefined }} />
              </button>
              {contentOpen && (
                <>
                  <div style={{ position: 'fixed', inset: 0, zIndex: 1190 }} onClick={() => setContentOpen(false)} />
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 10px)',
                      left: 0,
                      zIndex: 1195,
                      background: '#FFFFFF',
                      border: `3px solid ${C.brown}`,
                      borderRadius: 18,
                      boxShadow: `0 8px 0 ${C.brown}, 0 22px 44px rgba(67,47,47,0.18)`,
                      padding: 8,
                      minWidth: 230,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                    }}
                  >
                    <Link href="/content/home" className={linkCls(pathname === '/content/home')} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <HomeSvg size={16} /> Home page
                    </Link>
                    {categories.map((s) => {
                      const Icon = SECTION_ICONS[s.slug as SectionSlug] ?? FrameSvg;
                      return (
                        <Link
                          key={s.slug}
                          href={`/content/${s.slug}`}
                          className={linkCls(pathname === `/content/${s.slug}`)}
                          style={{ display: 'flex', alignItems: 'center', gap: 9 }}
                        >
                          <Icon size={16} /> {s.title.en}
                          <span style={{ fontWeight: 600, opacity: 0.6, fontSize: 12 }}>{s.title.zh}</span>
                        </Link>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
            <Link href="/typography" className={linkCls(pathname === '/typography')}>
              Typography
            </Link>
            <Link href="/media" className={linkCls(pathname === '/media')}>
              Media
            </Link>
            <Link href="/settings" className={linkCls(pathname === '/settings')}>
              Settings
            </Link>
          </nav>

          <div className="adm-shell-desktop">
            <Btn variant="ghost" size="sm" icon={<LogoutSvg />} onClick={handleLogout}>
              Logout
            </Btn>
          </div>

          {/* Mobile hamburger */}
          <div className="adm-shell-burger">
            <IconBtn label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen((v) => !v)} size={38}>
              {menuOpen ? <CloseSvg size={17} /> : <MenuSvg size={17} />}
            </IconBtn>
          </div>
        </div>

        {/* Mobile nav panel */}
        {menuOpen && (
          <nav
            className="adm-shell-mobile-panel"
            aria-label="Admin"
            style={{
              borderTop: `2px solid ${C.brown}`,
              background: '#FFFFFF',
              padding: '10px 16px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            {mobileLinks}
            <div style={{ marginTop: 8 }}>
              <Btn variant="ghost" size="sm" icon={<LogoutSvg />} onClick={handleLogout}>
                Logout
              </Btn>
            </div>
          </nav>
        )}
      </header>

      <main style={{ width: '100%', maxWidth: 1080, margin: '0 auto', padding: '28px 16px 90px', flex: 1 }}>{children}</main>
    </div>
  );
}
