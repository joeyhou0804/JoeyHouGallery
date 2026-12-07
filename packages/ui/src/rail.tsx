'use client'

/* RailSection — gallery display rail: header row (title + action), a
   horizontal drag scroll row of tilted cards, an optional character-art
   overlap riding the rail edge, and an optional giant faint backdrop
   word behind everything. */

import * as React from 'react'
import { Children } from 'react'
import { C, cx } from './tokens'
import { useDragScroll, useInView } from './hooks'
import { ScrollProgressBar } from './carousel'

const RAIL_TILTS = [-2.2, 1.6, -1.8, 2.4, -1.4, 2, -2.6, 1.2]

export interface RailSectionProps {
  /* Left side of the header row (e.g. a SectionHeading or white title) */
  title: React.ReactNode
  /* Right side of the header row (e.g. a ChunkyButton "See all") */
  action?: React.ReactNode
  children: React.ReactNode
  /* Character art overlapping the rail edge (half outside), jg-float */
  overlap?: React.ReactNode
  overlapPosition?: 'left' | 'right'
  /* Rail background color */
  tone?: string
  /* Giant faint echo-outline word behind the rail */
  backdropWord?: string
  /* Backdrop word color (default white at low opacity) */
  backdropColor?: string
  /* Faded mask on the row's left/right edges */
  edgeFade?: boolean
  /* Progress bar track color under the row (hidden when nothing scrolls) */
  trackColor?: string
  ariaLabel?: string
  className?: string
  style?: React.CSSProperties
}

export function RailSection({
  title,
  action,
  children,
  overlap,
  overlapPosition = 'right',
  tone,
  backdropWord,
  backdropColor = '#FFFFFF',
  edgeFade = true,
  trackColor = C.yellow,
  ariaLabel,
  className,
  style,
}: RailSectionProps) {
  const items = Children.toArray(children)
  const { rowRef, dragRef, frac, canScroll, scrollToFrac, handlers } = useDragScroll([items.length])
  const [sectionRef, inView] = useInView<HTMLElement>({ threshold: 0.08 })

  return (
    <section
      ref={sectionRef}
      className={cx('jg-rail', inView && 'jg-letters-in', className)}
      style={{ background: tone, ...style }}
      aria-label={ariaLabel}
    >
      {backdropWord && (
        <div className="jg-rail-word" aria-hidden="true">
          <span
            className="jg-echo-ghost"
            style={{
              WebkitTextFillColor: 'transparent',
              WebkitTextStroke: `2px ${backdropColor}`,
              opacity: 0.16,
            }}
          >
            {Array.from(backdropWord.toUpperCase()).map((ch, i) => (
              <span key={i} className="jg-letter" style={{ ['--i' as never]: i }}>
                {ch === ' ' ? ' ' : ch}
              </span>
            ))}
          </span>
        </div>
      )}

      <div className="jg-rail-head">
        <div style={{ minWidth: 0 }}>{title}</div>
        {action && <div style={{ flexShrink: 0 }}>{action}</div>}
      </div>

      <div className="jg-rail-body">
        <div
          ref={rowRef}
          {...handlers}
          className={cx('jg-scroll-row', edgeFade && 'jg-rail-mask')}
          role="region"
          aria-label={ariaLabel ?? 'Gallery rail'}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 20,
            overflowX: 'auto',
            overflowY: 'hidden',
            padding: '16px 4px 12px',
            userSelect: 'none',
            scrollSnapType: 'x proximity',
            touchAction: 'pan-x pan-y',
            cursor: canScroll ? 'grab' : undefined,
            justifyContent: canScroll ? undefined : 'center',
          }}
        >
          {items.map((child, i) => {
            const tilt = RAIL_TILTS[i % RAIL_TILTS.length] ?? 0
            return (
              <div
                key={i}
                className="jg-card jg-strip-cell"
                style={{ ['--tilt' as never]: `${tilt}deg` } as React.CSSProperties}
                onClickCapture={e => {
                  if (dragRef.current?.moved) {
                    e.preventDefault()
                    e.stopPropagation()
                  }
                }}
              >
                {child}
              </div>
            )
          })}
        </div>
        {canScroll && <ScrollProgressBar frac={frac} trackColor={trackColor} onDrag={scrollToFrac} />}
      </div>

      {overlap && (
        <div
          className="jg-float jg-rail-overlap"
          style={overlapPosition === 'right' ? { right: '-3%', top: '-56px' } : { left: '-3%', top: '-56px' }}
          aria-hidden="true"
        >
          {overlap}
        </div>
      )}
    </section>
  )
}
