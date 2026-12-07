"use client";

/* Site chrome. SiteNav: sticky header, transparent over the hero, frosted
   glass once scrolled; pill links fill with red on hover; EN/中文 toggle;
   mobile hamburger panel. SiteFooter: compact Studio-style brand and credits with a burst edge. */

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { C, cx } from "./tokens";
import { SiteLogo } from "./logo";
import { ArrowSvg } from "./icons";

export type NavLocale = "en" | "zh";

export interface NavItem {
  href: string;
  label: string;
  active?: boolean;
  color?: string;
  ink?: string;
}

export interface SiteNavProps {
  items: NavItem[];
  onNavigate?: (href: string) => void;
  locale?: NavLocale;
  onLocaleChange?: (locale: NavLocale) => void;
  /* Logo slot (defaults to SiteLogo) */
  logo?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function SiteNav({
  items,
  onNavigate,
  locale = "en",
  onLocaleChange,
  logo,
  className,
  style,
}: SiteNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Tap anywhere outside the header closes the mobile menu
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node))
        setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menuOpen]);

  const langToggle = onLocaleChange ? (
    <button
      type="button"
      onClick={() => onLocaleChange(locale === "zh" ? "en" : "zh")}
      className="jg-nav-lang"
      aria-label={locale === "zh" ? "Switch to English" : "切换到中文"}
    >
      {locale === "zh" ? "EN" : "中文"}
    </button>
  ) : null;

  return (
    <header
      ref={headerRef}
      onClick={(event) => {
        if (!onNavigate || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = (event.target as Element).closest('a');
        const href = link?.getAttribute('href');
        if (!href?.startsWith('/') || href.startsWith('//') || link?.target || link?.hasAttribute('download')) return;
        event.preventDefault();
        setMenuOpen(false);
        onNavigate(href);
      }}
      className={cx("jg-nav", scrolled && "jg-nav-scrolled", items.length > 8 && "jg-nav-many", className)}
      style={style}
    >
      <div
        style={{
          margin: "0 auto",
          display: "flex",
          height: 64,
          maxWidth: 1152,
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
        }}
      >
        {logo ?? <SiteLogo href="/" locale={locale} />}

        {/* Desktop nav */}
        <nav className="jg-nav-desktop" aria-label="Main">
          {items.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cx("jg-nav-link", link.active && "jg-nav-link-active")}
              aria-current={link.active ? "page" : undefined}
              style={{ '--nav-color': link.color ?? C.red, '--nav-ink': link.ink ?? C.paper } as React.CSSProperties}
            >
              {link.label}
            </a>
          ))}
          {langToggle}
        </nav>

        {/* Mobile controls */}
        <div className="jg-nav-mobile">
          {langToggle}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={locale === "zh" ? "切换菜单" : "Toggle menu"}
            aria-expanded={menuOpen}
            className={cx("jg-nav-burger", menuOpen && "jg-nav-burger-open")}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile nav panel */}
      <nav
        className={cx("jg-nav-panel", !menuOpen && "jg-nav-panel-closed")}
        aria-label="Mobile"
        aria-hidden={!menuOpen}
      >
        {items.map((link, i) => (
          <a
            key={link.href}
            href={link.href}
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="jg-nav-panel-link"
            aria-current={link.active ? "page" : undefined}
            style={{
              borderTop: i === 0 ? "none" : `1px solid ${C.offwhite}`,
              color: link.active ? (link.ink ?? C.paper) : C.brown,
              background: link.active ? (link.color ?? C.red) : undefined,
            }}
          >
            {link.label}
            <ArrowSvg size={15} strokeWidth={3} />
          </a>
        ))}
      </nav>
    </header>
  );
}

/* ---------- SiteFooter ---------- */

export interface SiteFooterProps {
  items?: NavItem[];
  locale?: NavLocale;
  /* Logo slot (defaults to an inverted lg SiteLogo) */
  logo?: React.ReactNode;
  /* Credits on the right side of the footer */
  note?: React.ReactNode;
  /* Social links beneath the brand */
  socials?: React.ReactNode;
  /* Copyright line slot */
  copyright?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function SiteFooter({
  items = [],
  locale = "en",
  logo,
  note,
  socials,
  copyright,
  className,
  style,
}: SiteFooterProps) {
  return (
    <footer
      className={cx("jg-footer", className)}
      style={{ ["--jg-footer-color" as string]: C.brown, ...style }}
    >
      <svg
        className="jg-footer-edge"
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 90 L0 34 L70 58 L130 14 L200 62 L270 26 L340 66 L410 18 L480 56 L540 10 L610 52 L680 30 L750 70 L820 24 L890 60 L950 12 L1020 56 L1090 32 L1160 66 L1230 16 L1300 52 L1370 36 L1440 60 L1440 90 Z" />
      </svg>
      <div className="jg-footer-inner">
        <div className="jg-footer-brand">
          {logo ?? <SiteLogo invert locale={locale} />}
          {socials && <div className="jg-footer-socials">{socials}</div>}
          {items.length > 0 && (
            <nav aria-label="Footer" className="jg-footer-nav">
              {items.map((link) => (
                <a key={link.href} href={link.href} className="jg-footer-link">
                  {link.label}
                </a>
              ))}
            </nav>
          )}
        </div>
        <div className="jg-footer-credits">
          <div>
            {note ??
              (locale === "zh"
                ? "本站提供中英文内容 · 画作、手工与好玩的东西都在这里"
                : "This site is available in English and 中文 — art, crafts and playful things live here.")}
          </div>
          <div className="jg-footer-copyright">
            {copyright ?? `© ${new Date().getFullYear()} Joey Hou`}
          </div>
        </div>
      </div>
    </footer>
  );
}
