'use client'

/* Reveal — one-way IntersectionObserver entrance.
   CountUp — rAF count-up with cubic ease-out, starting when scrolled
   into view. */

import * as React from 'react'
import { useEffect, useRef, useState } from 'react'
import { cx } from './tokens'

export interface RevealProps {
  children: React.ReactNode
  /* Stagger delay in ms */
  delay?: number
  className?: string
  style?: React.CSSProperties
}

export function Reveal({ children, delay = 0, className, style }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // One-way: once revealed, stay revealed. Toggling both ways makes
    // elements at the viewport edge flicker on mobile (scroll bounce and
    // the collapsing browser chrome repeatedly cross the threshold).
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const obs = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          setVisible(true)
          obs.disconnect()
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={cx('jg-reveal', visible && 'jg-reveal-visible', className)}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  )
}

export interface CountUpProps {
  value: number
  /* Animation duration in ms */
  duration?: number
  className?: string
  style?: React.CSSProperties
}

export function CountUp({ value, duration = 1400, className, style }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(0)
  const stateRef = useRef({ started: false, raf: 0, shown: 0 })
  const latestValue = useRef(value)
  latestValue.current = value

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const animateTo = (target: number, dur: number) => {
      const from = stateRef.current.shown
      const t0 = performance.now()
      cancelAnimationFrame(stateRef.current.raf)
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / dur)
        const eased = 1 - Math.pow(1 - p, 3)
        const v = Math.round(from + (target - from) * eased)
        stateRef.current.shown = v
        setDisplay(v)
        if (p < 1) stateRef.current.raf = requestAnimationFrame(tick)
      }
      stateRef.current.raf = requestAnimationFrame(tick)
    }
    const start = () => {
      if (stateRef.current.started) return
      stateRef.current.started = true
      animateTo(latestValue.current, duration)
    }
    if (typeof IntersectionObserver === 'undefined') {
      start()
      return () => cancelAnimationFrame(stateRef.current.raf)
    }
    const obs = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          start()
          obs.disconnect()
        }
      },
      { threshold: 0.4 }
    )
    obs.observe(el)
    return () => {
      obs.disconnect()
      cancelAnimationFrame(stateRef.current.raf)
    }
  }, [])

  // Real value arriving after the first run (e.g. API finished) → animate again.
  useEffect(() => {
    if (stateRef.current.started && stateRef.current.shown !== value) {
      const from = stateRef.current.shown
      const t0 = performance.now()
      cancelAnimationFrame(stateRef.current.raf)
      const dur = Math.min(900, duration)
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / dur)
        const eased = 1 - Math.pow(1 - p, 3)
        const v = Math.round(from + (value - from) * eased)
        stateRef.current.shown = v
        setDisplay(v)
        if (p < 1) stateRef.current.raf = requestAnimationFrame(tick)
      }
      stateRef.current.raf = requestAnimationFrame(tick)
    }
  }, [value, duration])

  return (
    <span ref={ref} className={className} style={style}>
      {display}
    </span>
  )
}
