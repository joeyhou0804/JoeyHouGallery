/* Marquee — infinite scrolling band (e.g. at the foot of a page).
   Items are duplicated enough to loop seamlessly. */

import * as React from 'react'
import { C, DISPLAY, cx } from './tokens'
import { SparkleSvg } from './icons'

export interface MarqueeProps {
  /* Band background color */
  fill?: string
  /* Text color */
  color?: string
  /* Items to loop; plain strings get the display font treatment */
  items: React.ReactNode[]
  /* Loop duration in seconds (lower = faster) */
  speed?: number
  separator?: React.ReactNode
  className?: string
  style?: React.CSSProperties
  ariaHidden?: boolean
}

export function Marquee({
  fill = C.red,
  color = C.paper,
  items,
  speed = 26,
  separator,
  className,
  style,
  ariaHidden = true,
}: MarqueeProps) {
  const row = [...items, ...items, ...items, ...items]
  const sep = separator ?? <SparkleSvg size={14} color={color} strokeWidth={2.2} />
  return (
    <div
      className={cx('jg-marquee', className)}
      aria-hidden={ariaHidden || undefined}
      style={{ position: 'relative', overflow: 'hidden', background: fill, ...style }}
    >
      <div
        className="jg-marquee-track"
        style={{ display: 'flex', width: 'max-content', alignItems: 'center', gap: 40, padding: '10px 0', animationDuration: `${speed}s` }}
      >
        {row.map((item, i) => (
          <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 40, whiteSpace: 'nowrap' }}>
            <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 18, color, letterSpacing: 1.5 }}>
              {item}
            </span>
            {sep}
          </span>
        ))}
      </div>
    </div>
  )
}
