/* Section dividers — full-width SVGs that join alternating colored
   sections. ZigzagDivider is the gallery's signature "teeth" edge;
   WaveDivider is the soft alternate. Both stretch with
   preserveAspectRatio="none". */

import * as React from 'react'
import { cx } from './tokens'

export interface DividerProps {
  /* Fill color — use the color of the section the divider flows INTO */
  fill: string
  /* Mirror vertically (for the top edge of a section) */
  flip?: boolean
  className?: string
  style?: React.CSSProperties
}

export interface ZigzagDividerProps extends DividerProps {
  /* Tooth width in px — overrides the adaptive clamp(14px, 2.2vw, 26px) */
  toothWidth?: number
}

/* Adaptive CSS teeth: fixed-size repeating triangles (clamped to the
   viewport), so teeth stay small on every screen instead of stretching
   with the SVG viewBox. The CSS shape is a flat top edge with teeth
   pointing down; bottom-edge usage (the default) mirrors it so the teeth
   point UP into the section above, like the original site. */
export function ZigzagDivider({ fill, flip = false, toothWidth, className, style }: ZigzagDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={cx('jg-zigzag', className)}
      style={{
        ['--jg-zz-fill' as never]: fill,
        ['--jg-zz-w' as never]: toothWidth ? `${toothWidth}px` : undefined,
        marginBottom: flip ? 0 : -1,
        marginTop: flip ? -1 : 0,
        transform: flip ? undefined : 'scaleY(-1)',
        ...style,
      }}
    />
  )
}

export function WaveDivider({ fill, flip = false, className, style }: DividerProps) {
  return (
    <svg
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cx('jg-divider', className)}
      style={{
        display: 'block',
        width: '100%',
        height: 'clamp(34px, 6vw, 78px)',
        position: 'relative',
        zIndex: 2,
        marginBottom: flip ? 0 : -1,
        marginTop: flip ? -1 : 0,
        transform: flip ? 'scaleY(-1)' : undefined,
        ...style,
      }}
    >
      <path d="M0 44 C240 88 480 8 720 46 C960 84 1200 10 1440 48 L1440 90 L0 90 Z" fill={fill} />
    </svg>
  )
}
