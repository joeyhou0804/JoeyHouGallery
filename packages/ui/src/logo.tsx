/* SiteLogo — rounded-square badge with a paint-star spark mark + wordmark
   text. The wordmark is a styled <span> (so the app's display font applies),
   the mark is inline SVG. */

import * as React from 'react'
import { C, DISPLAY, cx } from './tokens'

export interface SiteLogoProps {
  /* Wordmark language: EN "Joey Hou Gallery" / 中文 "Joey Hou 画廊" */
  locale?: 'en' | 'zh'
  /* For dark backgrounds: white wordmark + white badge outline */
  invert?: boolean
  size?: 'sm' | 'md' | 'lg'
  /* Renders the lockup as a link when set */
  href?: string
  className?: string
  style?: React.CSSProperties
}

const SIZES = {
  sm: { mark: 26, text: 13, sub: 7.5, gap: 8 },
  md: { mark: 34, text: 17, sub: 8.5, gap: 10 },
  lg: { mark: 44, text: 22, sub: 10, gap: 12 },
} as const

export function LogoMark({ size = 34, invert = false }: { size?: number; invert?: boolean }) {
  const stroke = invert ? C.paper : C.brown
  return (
    <span className="jg-logo-mark" style={{ display: 'inline-flex', transform: 'rotate(-4deg)', lineHeight: 0 }} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 48 48">
        <rect x="3.5" y="3.5" width="41" height="41" rx="12.5" fill={C.red} stroke={stroke} strokeWidth="3.4" />
        <path
          d="M24 9.5 L28.3 19.6 L39.1 20.4 L30.6 27.7 L33.2 38.3 L24 32.7 L14.8 38.3 L17.4 27.7 L8.9 20.4 L19.7 19.6 Z"
          fill={C.yellow}
          stroke={stroke}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path d="M36.2 9.8 L37.3 12.7 L40.2 13.8 L37.3 14.9 L36.2 17.8 L35.1 14.9 L32.2 13.8 L35.1 12.7 Z" fill={C.paper} />
      </svg>
    </span>
  )
}

export function SiteLogo({ locale = 'en', invert = false, size = 'md', href, className, style }: SiteLogoProps) {
  const s = SIZES[size]
  const zh = locale === 'zh'
  const textColor = invert ? C.paper : C.brown
  const inner = (
    <>
      <LogoMark size={s.mark} invert={invert} />
      <span style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', lineHeight: 1 }}>
        <span
          style={{
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: s.text,
            letterSpacing: zh ? 1.5 : 0.6,
            color: textColor,
            whiteSpace: 'nowrap',
          }}
        >
          {zh ? 'Joey Hou 画廊' : 'Joey Hou Gallery'}
        </span>
        <span
          style={{
            fontFamily: DISPLAY,
            fontWeight: 600,
            fontSize: s.sub,
            letterSpacing: zh ? 3 : 2.6,
            textTransform: 'uppercase',
            color: invert ? 'rgba(255,255,255,0.72)' : C.gray,
            marginTop: 3,
          }}
        >
          {zh ? '作品集 · 玩乐 · 创作' : 'Art · Play · Create'}
        </span>
      </span>
    </>
  )
  const cls = cx('jg-logo', className)
  const mergedStyle: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: s.gap, width: 'fit-content', textDecoration: 'none', ...style }
  if (href) {
    return (
      <a href={href} className={cls} style={mergedStyle} aria-label={zh ? 'Joey Hou 画廊' : 'Joey Hou Gallery'}>
        {inner}
      </a>
    )
  }
  return (
    <span className={cls} style={mergedStyle}>
      {inner}
    </span>
  )
}
