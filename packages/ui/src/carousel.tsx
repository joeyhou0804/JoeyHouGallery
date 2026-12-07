'use client'

/* Carousels.
   ScrollStrip — tilted full-bleed horizontal drag row with a chunky
   draggable progress bar. DrumCarousel — cards ride a virtual cylinder
   (center card straight + highest), drag/swipe/trackpad to rotate. */

import * as React from 'react'
import { Children, useEffect, useRef, useState } from 'react'
import { C } from './tokens'
import { Reveal } from './reveal'
import { useDragScroll } from './hooks'

/* ---------- Scroll progress bar — colored track + draggable dark handle ---------- */

export function ScrollProgressBar({
  frac,
  onDrag,
  trackColor = C.yellow,
  ariaLabel = 'Scroll position',
}: {
  frac: number
  onDrag?: (frac: number) => void
  trackColor?: string
  ariaLabel?: string
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ startX: number; startFrac: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  const onHandleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onDrag) return
    e.preventDefault()
    e.stopPropagation()
    dragRef.current = { startX: e.clientX, startFrac: frac }
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* best-effort */
    }
    setDragging(true)
  }
  const onHandleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    const track = trackRef.current
    if (!d || !track || !onDrag) return
    const trackW = track.clientWidth - 30
    onDrag(Math.max(0, Math.min(1, d.startFrac + (e.clientX - d.startX) / trackW)))
  }
  const onHandleUp = () => {
    dragRef.current = null
    setDragging(false)
  }

  return (
    <div style={{ margin: '20px auto 0', maxWidth: 768, padding: '0 16px' }}>
      <div ref={trackRef} style={{ position: 'relative', height: 8, width: '100%', borderRadius: 999, background: trackColor }}>
        <div
          role="slider"
          aria-label={ariaLabel}
          aria-valuenow={Math.round(frac * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          tabIndex={onDrag ? 0 : -1}
          onKeyDown={e => {
            if (!onDrag) return
            if (e.key === 'ArrowLeft') onDrag(Math.max(0, frac - 0.08))
            if (e.key === 'ArrowRight') onDrag(Math.min(1, frac + 0.08))
          }}
          onPointerDown={onHandleDown}
          onPointerMove={onHandleMove}
          onPointerUp={onHandleUp}
          onPointerCancel={onHandleUp}
          style={{
            position: 'absolute',
            top: '50%',
            transform: 'translateY(-50%)',
            height: 16,
            width: 30,
            borderRadius: 999,
            left: `calc(${frac} * (100% - 30px))`,
            background: C.brown,
            transition: dragging ? 'none' : 'left 0.08s linear',
            cursor: onDrag ? (dragging ? 'grabbing' : 'grab') : undefined,
            touchAction: 'none',
          }}
        />
      </div>
    </div>
  )
}

/* ---------- ScrollStrip ---------- */

const STRIP_TILTS = [-2.4, 1.8, -1.6, 2.2, -2, 1.4, -2.8, 1.6]

export interface ScrollStripProps {
  children: React.ReactNode
  /* Break out of the centered parent and bleed off both screen edges */
  fullBleed?: boolean
  /* Progress bar track color (use #fff on colored sections) */
  trackColor?: string
  /* Auto-tilt each child (signature staggered rotation) */
  tilted?: boolean
  ariaLabel?: string
  className?: string
  style?: React.CSSProperties
}

export function ScrollStrip({ children, fullBleed = true, trackColor = C.yellow, tilted = true, ariaLabel = 'Scrollable strip', className, style }: ScrollStripProps) {
  const items = Children.toArray(children)
  const { rowRef, dragRef, frac, canScroll, scrollToFrac, handlers } = useDragScroll([items.length])

  return (
    <div className={className} style={style}>
      <div
        style={
          fullBleed
            ? { position: 'relative', left: '50%', width: '100vw', transform: 'translateX(-50%)' }
            : undefined
        }
      >
        <div
          ref={rowRef}
          {...handlers}
          className="jg-scroll-row"
          role="region"
          aria-label={ariaLabel}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 20,
            overflowX: 'auto',
            overflowY: 'hidden',
            padding: fullBleed ? '12px 20px' : '12px 4px',
            userSelect: 'none',
            scrollSnapType: 'x proximity',
            touchAction: 'pan-x pan-y',
            cursor: canScroll ? 'grab' : undefined,
            justifyContent: canScroll ? undefined : 'center',
          }}
        >
          {items.map((child, i) => {
            const tilt = STRIP_TILTS[i % STRIP_TILTS.length] ?? 0
            return (
              <Reveal key={i} delay={(i % 4) * 80} className="jg-strip-cell">
                <div
                  className="jg-card"
                  style={{ ['--tilt' as never]: `${tilted ? tilt : 0}deg` } as React.CSSProperties}
                  onClickCapture={e => {
                    if (dragRef.current?.moved) {
                      e.preventDefault()
                      e.stopPropagation()
                    }
                  }}
                >
                  {child}
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>

      {canScroll && (
        <ScrollProgressBar
          frac={frac}
          trackColor={trackColor}
          onDrag={scrollToFrac}
        />
      )}
    </div>
  )
}

/* ---------- DrumCarousel — cards on a virtual cylinder ---------- */

const DRUM_STEP = 14
const DRUM_RADIUS = 780
const DRUM_STEP_WIDE = 15
const DRUM_RADIUS_WIDE = 1150
const DRUM_DROP_WIDE = 980
const DRAG_PX_PER_CARD = 150

export interface DrumCarouselProps {
  children: React.ReactNode
  ariaLabel?: string
  /* Tighter geometry for narrow containers (dialogs) */
  compact?: boolean
  hint?: string
  className?: string
  style?: React.CSSProperties
}

export function DrumCarousel({ children, ariaLabel = 'Carousel', compact = false, hint, className, style }: DrumCarouselProps) {
  const items = Children.toArray(children)
  const total = items.length

  const [offset, setOffset] = useState(0)
  const [snapping, setSnapping] = useState(false)
  const [hasDragged, setHasDragged] = useState(false)
  const [wide, setWide] = useState(false)
  const dragRef = useRef<{ startX: number; startOffset: number; moved: boolean } | null>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const wheelSnapTimeout = useRef<number | null>(null)

  const radius = compact ? 520 : wide ? DRUM_RADIUS_WIDE : DRUM_RADIUS
  const step = compact ? DRUM_STEP : wide ? DRUM_STEP_WIDE : DRUM_STEP

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(min-width: 900px)')
    setWide(mq.matches)
    const handler = (e: MediaQueryListEvent) => setWide(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  const clampOffset = (v: number) => Math.max(0, Math.min(total - 1, v))

  // Horizontal trackpad / wheel scrolling drives the drum.
  useEffect(() => {
    const el = trackRef.current
    if (!el || total === 0) return
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      setHasDragged(true)
      setOffset(prev => {
        const raw = prev + e.deltaX / DRAG_PX_PER_CARD
        const clamped = Math.max(0, Math.min(total - 1, raw))
        return clamped + (raw - clamped) * 0.35
      })
      if (wheelSnapTimeout.current) window.clearTimeout(wheelSnapTimeout.current)
      wheelSnapTimeout.current = window.setTimeout(() => {
        setSnapping(true)
        setOffset(prev => Math.max(0, Math.min(total - 1, Math.round(prev))))
        window.setTimeout(() => setSnapping(false), 60)
      }, 140)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', onWheel)
      if (wheelSnapTimeout.current) window.clearTimeout(wheelSnapTimeout.current)
    }
  }, [total])

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { startX: e.clientX, startOffset: offset, moved: false }
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d) return
    const dx = e.clientX - d.startX
    if (Math.abs(dx) > 6) {
      if (!d.moved) {
        d.moved = true
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          /* best-effort */
        }
      }
      if (!hasDragged) setHasDragged(true)
    }
    const raw = d.startOffset - dx / DRAG_PX_PER_CARD
    const clamped = clampOffset(raw)
    setOffset(clamped + (raw - clamped) * 0.35)
  }
  const onPointerUp = () => {
    if (!dragRef.current) return
    setSnapping(true)
    setOffset(clampOffset(Math.round(offset)))
    window.setTimeout(() => {
      setSnapping(false)
      dragRef.current = null
    }, 60)
  }

  if (total === 0) return null

  return (
    <Reveal className={className} style={style}>
      <div style={{ position: 'relative', left: '50%', width: '100vw', transform: 'translateX(-50%)' }}>
        <div
          ref={trackRef}
          role="region"
          aria-label={ariaLabel}
          style={{
            position: 'relative',
            height: compact ? 'clamp(320px, 40vw, 400px)' : 'clamp(400px, 44vw, 520px)',
            touchAction: 'pan-y',
            cursor: 'grab',
            overflow: 'visible',
            userSelect: 'none',
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {items.map((child, i) => {
            const a = (i - offset) * step
            const rad = (a * Math.PI) / 180
            const x = radius * Math.sin(rad)
            const y = (wide && !compact ? DRUM_DROP_WIDE : radius * 0.85) * (1 - Math.cos(rad))
            const scale = 1 - Math.min(0.24, Math.abs(a) * 0.007)
            const fadeStart = compact ? step : 28
            const fadeEnd = fadeStart + 14
            const opacity = Math.abs(a) > fadeEnd ? 0 : 1 - Math.max(0, (Math.abs(a) - fadeStart) / (fadeEnd - fadeStart))
            return (
              <div
                key={i}
                className="jg-drum-card"
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${a}deg) scale(${scale})`,
                  transformOrigin: '50% 50%',
                  opacity,
                  zIndex: 100 - Math.round(Math.abs(a)),
                  transition: snapping ? 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease-out' : 'none',
                  pointerEvents: opacity < 0.4 ? 'none' : 'auto',
                }}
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

        {hint && (
          <div
            aria-hidden="true"
            className="jg-pop-in"
            style={{
              pointerEvents: 'none',
              position: 'absolute',
              bottom: -8,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              borderRadius: 999,
              background: C.paper,
              border: `2.5px solid ${C.brown}`,
              boxShadow: `0 3px 0 ${C.brown}`,
              padding: '6px 16px',
              fontSize: 12,
              fontWeight: 700,
              color: C.brown,
              opacity: hasDragged ? 0 : 1,
              transition: 'opacity 0.5s ease-out',
              whiteSpace: 'nowrap',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M19 12H5M11 5l-7 7 7 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {hint}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </div>
    </Reveal>
  )
}
