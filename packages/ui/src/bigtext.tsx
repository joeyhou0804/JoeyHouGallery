'use client'

/* Big display text — Nintendo "Super Mario" site idioms, gallery dialect.
   EchoTextBand: giant ghost/outline phrase repeated across a section
   boundary (optionally marquee-scrolling). BlockWordBackdrop: one
   enormous solid word filling a section's width, with parallax +
   per-letter pop-in and an overlaid heading/action slot. */

import * as React from 'react'
import { C, cx } from './tokens'
import { useInView, useParallax } from './hooks'
import { BlockWord, type WordLayoutInput } from './blockletters'

/* ---------- per-letter splitter (letters animate with --i delay) ---------- */

function Letters({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="jg-letter" style={{ ['--i' as never]: i }} aria-hidden="true">
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </>
  )
}

/* ---------- EchoTextBand ---------- */

export interface EchoTextBandProps {
  text: string
  /* Ghost stroke color (default paper white); in 'echo' variant also the
     solid leading-copy color unless accentColor overrides it */
  color?: string
  /* 'echo' variant only: color of the solid leading copy */
  accentColor?: string
  /* Phrase repeats per row (marquee: per half) */
  count?: number
  /* Marquee duration in seconds; 0/undefined = static band */
  speed?: number
  rotate?: number
  variant?: 'outline' | 'echo'
  className?: string
  style?: React.CSSProperties
}

export function EchoTextBand({
  text,
  color = C.paper,
  accentColor,
  count = 4,
  speed = 0,
  rotate = -1.5,
  variant = 'outline',
  className,
  style,
}: EchoTextBandProps) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.1 })

  const ghostStyle: React.CSSProperties = {
    WebkitTextFillColor: 'transparent',
    WebkitTextStroke: `2px ${color}`,
    opacity: 0.45,
  }

  const instance = (key: number) => {
    if (variant === 'outline') {
      return (
        <span key={key} className="jg-echo-ghost" style={ghostStyle}>
          <Letters text={text} />
        </span>
      )
    }
    // 'echo': solid leading copy + two offset outline echoes behind it
    const solid = accentColor ?? color
    return (
      <span key={key} className="jg-echo-stack">
        <span className="jg-echo-copy jg-echo-ghost" style={{ ...ghostStyle, opacity: 0.25, transform: 'translate(0.12em, 0.12em)' }}>
          <Letters text={text} />
        </span>
        <span className="jg-echo-copy jg-echo-ghost" style={{ ...ghostStyle, opacity: 0.5, transform: 'translate(0.06em, 0.06em)' }}>
          <Letters text={text} />
        </span>
        <span className="jg-echo-front" style={{ color: solid, opacity: 0.9 }}>
          <Letters text={text} />
        </span>
      </span>
    )
  }

  const row = (half: number) => (
    <span key={half} className="jg-echo-row" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => instance(half * count + i))}
    </span>
  )

  const scrolling = speed > 0

  return (
    <div
      ref={ref}
      role="img"
      aria-label={text}
      className={cx('jg-echo-band', inView && 'jg-letters-in', className)}
      style={{ transform: `rotate(${rotate}deg)`, ...style }}
    >
      {scrolling ? (
        <div className="jg-marquee-track jg-echo-track" style={{ animationDuration: `${speed}s` }}>
          {row(0)}
          {row(1)}
        </div>
      ) : (
        <div className="jg-echo-track">{row(0)}</div>
      )}
    </div>
  )
}

/* ---------- BlockWordBackdrop ---------- */

export interface BlockWordBackdropProps {
  word: string
  /* Solid word color (default gallery red) */
  color?: string
  /* Depth color: thick letter border in bevel mode, drop shadow otherwise */
  shadowColor?: string
  align?: 'left' | 'center'
  /* Content rendered over the word at the bottom-left (white heading +
     pill button row). Alternative: children. */
  overlay?: React.ReactNode
  children?: React.ReactNode
  /* Accessible label; recommended when the overlay doesn't state it */
  ariaLabel?: string
  /* Scroll parallax intensity (0 disables) */
  parallax?: number
  /* Pin the word to a section edge, full-bleed across the screen and
     slightly clipped by that edge (Nintendo-style "word on the edge").
     'none' (default) keeps it as a centered padded section. */
  edge?: 'top' | 'bottom' | 'none'
  /* Nintendo MARIO-style block letters: the word is composed from extracted
     glyph outlines (BlockWord) — flat faces with thick darker borders,
     slightly tilted and overlapping into one continuous color band.
     The viewBox is derived from the static advance table, so the word
     always fits one line with no runtime measurement. */
  bevel?: boolean
  /* Forwarded to BlockWord: full layout override (letter positions,
     boundary height, page-edge clips, per-junction z-order). */
  layout?: WordLayoutInput
  className?: string
  style?: React.CSSProperties
}

export function BlockWordBackdrop({
  word,
  color = C.red,
  shadowColor = C.brown,
  align = 'left',
  overlay,
  children,
  ariaLabel,
  parallax = 0.06,
  edge = 'none',
  layout,
  bevel = false,
  className,
  style,
}: BlockWordBackdropProps) {
  const [inViewRef, inView] = useInView<HTMLDivElement>({ threshold: 0.2 })
  const parallaxRef = useParallax<HTMLDivElement>(parallax)
  const wordRef = React.useRef<HTMLHeadingElement>(null)
  const overlayContent = overlay ?? children

  /* Fit the word to exactly one line at the container's width (Nintendo-style
     full-bleed word) — scales the CSS clamp() size down when the word would
     overflow, and re-fits on resize and once the display font has loaded.
     (HTML mode only; bevel mode fits via its static SVG viewBox.) */
  React.useEffect(() => {
    if (bevel) return
    const el = wordRef.current
    const parent = el?.parentElement
    if (!el || !parent) return
    const fit = () => {
      el.style.fontSize = ''
      const available = parent.clientWidth
      const needed = el.scrollWidth
      if (needed > available && needed > 0) {
        const current = parseFloat(getComputedStyle(el).fontSize)
        el.style.fontSize = `${Math.floor((current * available) / needed)}px`
      }
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(parent)
    document.fonts?.ready.then(fit).catch(() => {})
    return () => ro.disconnect()
  }, [word, edge, bevel])

  /* Edge mode: no horizontal padding (word spans the full screen width) and
     the word is nudged into the pinned edge so the section clips it. */
  const edgeStyle: React.CSSProperties =
    edge === 'none'
      ? {}
      : {
          padding: edge === 'bottom' ? 'clamp(20px, 3.5vw, 44px) 0 0' : '0 0 clamp(20px, 3.5vw, 44px)',
        }
  const wordEdgeStyle: React.CSSProperties =
    edge === 'none'
      ? {}
      : edge === 'bottom'
        ? { marginBottom: '-0.12em' }
        : { marginTop: '-0.12em', marginBottom: 'clamp(20px, 3.5vw, 44px)' }
  /* SVG words clip slightly less (font metrics already hug the glyphs) */
  const svgEdgeStyle: React.CSSProperties =
    edge === 'none' ? {} : edge === 'bottom' ? { marginBottom: '-2.5%' } : { marginTop: '-2.5%' }

  return (
    <section
      ref={inViewRef}
      className={cx('jg-blockword-section', inView && 'jg-letters-in', className)}
      style={{ ...edgeStyle, ...style }}
      aria-label={ariaLabel}
    >
      <div ref={parallaxRef} className="jg-blockword-parallax">
        {bevel ? (
          <div style={svgEdgeStyle}>
            <BlockWord word={word} color={color} borderColor={shadowColor} ariaLabel={ariaLabel} align={align} layout={layout} />
          </div>
        ) : (
          <h2
            ref={wordRef}
            className="jg-blockword"
            aria-hidden={overlayContent ? true : undefined}
            style={{
              color,
              textAlign: align,
              textShadow: `0.02em 0.02em 0 ${shadowColor}, 0.04em 0.04em 0 ${shadowColor}`,
              ...wordEdgeStyle,
            }}
          >
            {!overlayContent && <span className="jg-sr-only">{word}</span>}
            <Letters text={word.toUpperCase()} />
          </h2>
        )}
      </div>
      {overlayContent && <div className="jg-blockword-overlay">{overlayContent}</div>}
    </section>
  )
}
