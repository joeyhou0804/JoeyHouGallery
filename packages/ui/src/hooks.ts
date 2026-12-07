'use client'

/* Shared client hooks — one-way in-view detection, scroll parallax, and
   drag-to-scroll row mechanics (shared by ScrollStrip and RailSection). */

import type * as React from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'

/* ---------- useInView — one-way IntersectionObserver ---------- */

export interface UseInViewOptions {
  threshold?: number
  rootMargin?: string
}

export function useInView<T extends HTMLElement = HTMLDivElement>(options?: UseInViewOptions) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  const threshold = options?.threshold
  const rootMargin = options?.rootMargin

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const obs = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          setInView(true)
          obs.disconnect()
        }
      },
      { threshold: threshold ?? 0.15, rootMargin: rootMargin ?? '0px 0px -40px 0px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold, rootMargin])

  return [ref, inView] as const
}

/* ---------- useParallax — rAF-throttled scroll parallax ----------
   Translates the element by (distance of its center from the viewport
   center) * speed. GPU transform only; disabled under
   prefers-reduced-motion and on touch-only devices. */

export function useParallax<T extends HTMLElement = HTMLDivElement>(speed = 0.2) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || speed === 0) return
    if (typeof window === 'undefined' || !window.matchMedia) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fine.matches || reduced.matches) return

    let raf = 0
    const update = () => {
      raf = 0
      const rect = el.getBoundingClientRect()
      const elCenter = rect.top + rect.height / 2
      const delta = elCenter - window.innerHeight / 2
      el.style.transform = `translate3d(0, ${(-delta * speed).toFixed(1)}px, 0)`
    }
    const request = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      if (raf) cancelAnimationFrame(raf)
      el.style.transform = ''
    }
  }, [speed])

  return ref
}

/* ---------- useDragScroll — mouse/pen drag-to-scroll + progress ----------
   Touch swipes scroll natively; the JS drag is only for mouse/pen
   (routing touch through JS breaks on real phones). */

export interface DragScrollHandlers {
  onScroll: () => void
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void
  onPointerUp: () => void
  onPointerCancel: () => void
}

export function useDragScroll(deps: readonly unknown[] = []) {
  const rowRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ startX: number; scrollLeft: number; moved: boolean } | null>(null)
  const [frac, setFrac] = useState(0)
  const [canScroll, setCanScroll] = useState(true)

  const updateProg = useCallback(() => {
    const el = rowRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setFrac(max > 0 ? el.scrollLeft / max : 0)
    setCanScroll(max > 4)
  }, [])

  useEffect(() => {
    updateProg()
    const onResize = () => updateProg()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [updateProg, ...deps])

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    dragRef.current = { startX: e.clientX, scrollLeft: rowRef.current?.scrollLeft ?? 0, moved: false }
  }, [])

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    const el = rowRef.current
    if (!d || !el) return
    const dx = e.clientX - d.startX
    if (Math.abs(dx) > 6) {
      if (!d.moved) {
        // Mark moved before capturing: if capture throws, the row must still scroll.
        d.moved = true
        try {
          el.setPointerCapture(e.pointerId)
        } catch {
          /* best-effort */
        }
      }
      el.scrollLeft = d.scrollLeft - dx
    }
  }, [])

  const onPointerUp = useCallback(() => {
    const d = dragRef.current
    if (!d) return
    if (d.moved) {
      // Keep the record alive until the click event fires so it can be suppressed.
      window.setTimeout(() => {
        dragRef.current = null
      }, 80)
    } else {
      dragRef.current = null
    }
  }, [])

  const scrollToFrac = useCallback((f: number) => {
    const el = rowRef.current
    if (el) el.scrollLeft = f * (el.scrollWidth - el.clientWidth)
  }, [])

  const handlers: DragScrollHandlers = {
    onScroll: updateProg,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel: onPointerUp,
  }

  return { rowRef, dragRef, frac, canScroll, scrollToFrac, handlers }
}
