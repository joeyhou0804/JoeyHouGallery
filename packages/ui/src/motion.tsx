'use client'

/* Motion wrappers — ParallaxFloat (scroll parallax) and StaggerGrid
   (children pop in one-by-one on first viewport entry). */

import * as React from 'react'
import { Children } from 'react'
import { cx } from './tokens'
import { useInView, useParallax } from './hooks'

export interface ParallaxFloatProps {
  children: React.ReactNode
  /* Parallax intensity — 0.1–0.4 is sensible; 0 disables */
  speed?: number
  className?: string
  style?: React.CSSProperties
}

export function ParallaxFloat({ children, speed = 0.2, className, style }: ParallaxFloatProps) {
  const ref = useParallax<HTMLDivElement>(speed)
  return (
    <div ref={ref} className={cx('jg-parallax', className)} style={style}>
      {children}
    </div>
  )
}

export interface StaggerGridProps {
  children: React.ReactNode
  /* Delay between children, ms */
  delayStep?: number
  className?: string
  style?: React.CSSProperties
  itemClassName?: string
}

export function StaggerGrid({ children, delayStep = 70, className, style, itemClassName }: StaggerGridProps) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.12 })
  return (
    <div ref={ref} className={cx('jg-stagger', inView && 'jg-stagger-in', className)} style={style}>
      {Children.toArray(children).map((child, i) => (
        <div key={i} className={cx('jg-stagger-item', itemClassName)} style={{ ['--d' as never]: `${i * delayStep}ms` }}>
          {child}
        </div>
      ))}
    </div>
  )
}
