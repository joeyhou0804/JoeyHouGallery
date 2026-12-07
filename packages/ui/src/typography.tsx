/* Display typography — rotated two-tone section headings with a squiggle
   underline, marker-highlight labels, and kickers. */

import * as React from 'react'
import { C, DISPLAY, BODY, cx } from './tokens'
import { Reveal } from './reveal'

/* ---------- Kicker — small uppercase label above a heading ---------- */

export function Kicker({
  children,
  color = C.red,
  className,
  style,
}: {
  children: React.ReactNode
  color?: string
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <p
      className={cx('jg-kicker', className)}
      style={{
        fontFamily: DISPLAY,
        fontWeight: 700,
        fontSize: 'clamp(0.78rem, 1.8vw, 0.95rem)',
        letterSpacing: 3.5,
        textTransform: 'uppercase',
        color,
        margin: '0 0 10px',
        ...style,
      }}
    >
      {children}
    </p>
  )
}

/* ---------- Squiggle underline ---------- */

export function SquiggleSvg({ color = C.red, style }: { color?: string; style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="0 0 220 22"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="none"
      style={{ display: 'block', width: '100%', height: 13, ...style }}
    >
      <path d="M4 15 Q 30 5 58 13 T 112 13 T 166 13 T 216 11" stroke={color} strokeWidth="7" strokeLinecap="round" />
    </svg>
  )
}

/* Squiggle that overlays a single word (absolute, so it adds no height) */
export function SquiggleWord({ children, color = C.red, className, style }: { children: React.ReactNode; color?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <span className={className} style={{ position: 'relative', display: 'inline-block', ...style }}>
      {children}
      <span aria-hidden="true" style={{ position: 'absolute', bottom: '-0.55em', left: 0, width: '100%' }}>
        <SquiggleSvg color={color} />
      </span>
    </span>
  )
}

/* ---------- SectionHeading — kicker + rotated two-tone lines + squiggle.
   Self-wrapped in Reveal: headings always get the entrance effect. ---------- */

export interface SectionHeadingProps {
  line1: string
  /* Accent line (second tone), rendered rotated the other way */
  line2?: string
  kicker?: string
  sub?: string
  tone?: 'dark' | 'light'
  align?: 'center' | 'left'
  /* Accent color for line2 (default: red on light sections, yellow on colored) */
  accentColor?: string
  squiggle?: boolean
  squiggleColor?: string
  className?: string
  style?: React.CSSProperties
}

export function SectionHeading({
  line1,
  line2,
  kicker,
  sub,
  tone = 'dark',
  align = 'center',
  accentColor,
  squiggle = true,
  squiggleColor,
  className,
  style,
}: SectionHeadingProps) {
  const light = tone === 'light'
  const mainColor = light ? C.paper : C.brown
  const accent = accentColor ?? (light ? C.yellow : C.red)
  const squig = squiggleColor ?? (light ? C.paper : C.gold)
  const fontSize = 'clamp(2rem, 5.6vw, 3.9rem)'

  const line1El = (
    <span style={{ display: 'block', fontSize, color: mainColor, transform: 'rotate(-1.5deg)' }}>{line1}</span>
  )
  const line2El = line2 ? (
    <span style={{ display: 'block', fontSize, color: accent, transform: 'rotate(1.1deg)' }}>
      {squiggle ? <SquiggleWord color={squig}>{line2}</SquiggleWord> : line2}
    </span>
  ) : null

  return (
    <Reveal>
      <div
        className={className}
        style={{ marginBottom: 'clamp(32px, 6vw, 56px)', textAlign: align, ...style }}
      >
        {kicker && <Kicker color={light ? 'rgba(255,255,255,0.92)' : C.red}>{kicker}</Kicker>}
        <h2 style={{ fontFamily: DISPLAY, fontWeight: 700, lineHeight: 0.98, margin: 0 }}>
          {line2 ? (
            <>
              {line1El}
              {line2El}
            </>
          ) : squiggle ? (
            <span style={{ display: 'inline-block', fontSize, color: mainColor, transform: 'rotate(-1.5deg)' }}>
              <SquiggleWord color={squig}>{line1}</SquiggleWord>
            </span>
          ) : (
            line1El
          )}
        </h2>
        {sub && (
          <p
            style={{
              fontFamily: BODY,
              color: light ? 'rgba(255,255,255,0.88)' : C.gray,
              fontSize: 'clamp(0.95rem, 2vw, 1.08rem)',
              fontWeight: 600,
              maxWidth: 460,
              margin: '22px auto 0',
              ...(align === 'left' ? { marginLeft: 0, marginRight: 0 } : null),
            }}
          >
            {sub}
          </p>
        )}
      </div>
    </Reveal>
  )
}

/* ---------- HighlightLabel — marker highlight behind the text.
   Multi-line friendly: box-decoration-break: clone paints the wavy stroke
   behind every wrapped row. ---------- */

function highlightSvgDataUri(color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="12" viewBox="0 0 120 12" preserveAspectRatio="none"><path d="M5 8 Q 32 3 60 7 T 115 6" stroke="${color}" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`
}

export function HighlightLabel({
  children,
  color = C.yellow,
  textColor = C.brown,
  fontSize = 13,
  fontWeight = 800,
  rotate = -0.6,
  className,
  style,
}: {
  children: React.ReactNode
  color?: string
  textColor?: string
  fontSize?: number | string
  fontWeight?: number
  rotate?: number
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <span
      className={className}
      style={{ position: 'relative', display: 'inline-block', maxWidth: '100%', transform: `rotate(${rotate}deg)`, ...style }}
    >
      <span
        style={{
          fontFamily: DISPLAY,
          fontWeight,
          fontSize,
          color: textColor,
          lineHeight: 1.3,
          backgroundImage: highlightSvgDataUri(color),
          backgroundRepeat: 'no-repeat',
          backgroundSize: '100% 0.52em',
          backgroundPosition: '0 92%',
          WebkitBoxDecorationBreak: 'clone',
          boxDecorationBreak: 'clone',
        }}
      >
        {children}
      </span>
    </span>
  )
}
