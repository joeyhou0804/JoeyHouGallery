/* DrawLoader — an icon outline that draws itself in, holds, then undraws
   (the stroke chases itself off) in a loop. pathLength={1} normalizes
   every path so one dash pattern draws any shape; staggered delays make
   multi-part icons assemble. LoadingDots — three bouncing dots. */

import * as React from 'react'
import { C, cx } from './tokens'

export type DrawLoaderIcon = 'star' | 'palette' | 'frame' | 'controller' | 'pencil' | 'camera' | 'sparkle' | 'play' | 'book' | 'browser' | 'poster' | 'film' | 'report'

const DRAW_ICONS: Record<DrawLoaderIcon, { strokeWidth: number; paths: string[] }> = {
  book: {
    strokeWidth: 2.2,
    paths: [
      'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14',
      'M6 8h3M6 11h3M15 8h3M15 11h3',
    ],
  },
  browser: {
    strokeWidth: 2.2,
    paths: [
      'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z',
      'M3 9h18M6 6.5h.01M9 6.5h.01',
      'M9 12l-3 2.5L9 17M15 12l3 2.5-3 2.5',
    ],
  },
  poster: {
    strokeWidth: 2.2,
    paths: ['M5 3h14v18H5z', 'M8 6h8M8 9h5', 'M8 17l3-4 2 2 2-2 2 4'],
  },
  film: {
    strokeWidth: 2.2,
    paths: [
      'M3 7h18v14H3zM3 7V3h18v4',
      'M7 3l-3 4M13 3l-3 4M19 3l-3 4',
      'M10 11l5 3-5 3z',
    ],
  },
  report: {
    strokeWidth: 2.2,
    paths: ['M5 3h10l4 4v14H5zM15 3v5h4', 'M8 16v-3M12 16v-5M16 16v-2M8 19h8'],
  },
  star: { strokeWidth: 2.6, paths: ['M12 3.6l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z'] },
  palette: {
    strokeWidth: 2.4,
    paths: [
      'M12 3.8c4.8 0 8.2 3.3 8.2 7.3 0 2.5-1.8 4.3-4.3 4.3h-1.9c-1 0-1.6.7-1.6 1.5 0 .5.2.8.5 1.1.3.4.5.8.5 1.3 0 1-.8 1.6-1.8 1.6C7 21 3.7 17.4 3.7 12.7 3.7 7.8 7.3 3.8 12 3.8z',
      'M8.2 9.8h.01',
      'M12 8.3h.01',
      'M15.8 9.8h.01',
    ],
  },
  frame: {
    strokeWidth: 2.4,
    paths: ['M4.5 5.5h15v13h-15z', 'M7.5 15.5l2.8-3.3 2.3 2.7 1.9-2.1 2 2.7', 'M8.6 8.9h.01'],
  },
  controller: {
    strokeWidth: 2.4,
    paths: [
      'M7.6 7.6h8.8c2.7 0 4.4 2.1 4.4 5 0 2.2-1.2 4.2-2.8 4.2-1 0-1.8-.6-2.5-1.5-.6-.8-1.1-1.2-1.9-1.2h-3.2c-.8 0-1.3.4-1.9 1.2-.7.9-1.5 1.5-2.5 1.5-1.6 0-2.8-2-2.8-4.2 0-2.9 1.7-5 4.4-5z',
      'M7.8 10.4v3.2M6.2 12h3.2',
      'M15.6 11.4h.01M17.9 13.8h.01',
    ],
  },
  pencil: { strokeWidth: 2.4, paths: ['M4.2 19.8l.9-3.7L15.6 5.6a2 2 0 0 1 2.8 0l0 0a2 2 0 0 1 0 2.8L7.9 18.9l-3.7.9z', 'M13.6 7.6l2.8 2.8'] },
  camera: {
    strokeWidth: 2.4,
    paths: ['M8.3 6.8l1.3-2.3h4.8l1.3 2.3', 'M4 6.8h16a1.5 1.5 0 0 1 1.5 1.5v10.2a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5V8.3A1.5 1.5 0 0 1 4 6.8z', 'M12 16.6a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8z'],
  },
  sparkle: { strokeWidth: 2.4, paths: ['M12 3.4l2 5.5 5.6 2.1-5.5 2-2.1 5.6-2-5.5-5.6-2.1 5.5-2z'] },
  play: { strokeWidth: 2.6, paths: ['M8.5 5.8l9.5 6.2-9.5 6.2z'] },
}

export interface DrawLoaderProps {
  icon?: DrawLoaderIcon
  /* 'dark' on light backgrounds, 'light' (white) on colored sections */
  tone?: 'dark' | 'light'
  size?: number
  className?: string
  style?: React.CSSProperties
}

export function DrawLoader({ icon = 'star', tone = 'dark', size = 44, className, style }: DrawLoaderProps) {
  const conf = DRAW_ICONS[icon]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      data-loading-icon={icon}
      className={className}
      style={{ color: tone === 'light' ? '#FFFFFF' : C.brown, ...style }}
    >
      {conf.paths.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          className="jg-draw-path"
          stroke="currentColor"
          strokeWidth={conf.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ animationDelay: `${i * 0.16}s` }}
        />
      ))}
    </svg>
  )
}

export function LoadingDots({ color = C.brown, size = 8, label, className, style }: { color?: string; size?: number; label?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <span role="status" aria-label={label ?? 'Loading'} className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.6, ...style }}>
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className="jg-loading-dot"
          style={{ width: size, height: size, borderRadius: 999, background: color, animationDelay: `${i * 0.14}s` }}
        />
      ))}
    </span>
  )
}

/* SectionLoading — draw-in icon + optional label shown while data is in
   flight, so sections never vanish on slow connections. */
export function SectionLoading({ label, tone = 'dark', icon = 'star' }: { label?: string; tone?: 'dark' | 'light'; icon?: DrawLoaderIcon }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cx('jg-section-loading')}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '56px 0' }}
    >
      <span style={{ display: 'inline-flex' }}>
        <DrawLoader icon={icon} tone={tone} size={44} />
      </span>
      {label && (
        <span
          style={{
            fontWeight: 700,
            fontSize: 14,
            letterSpacing: 1,
            color: tone === 'light' ? '#FFFFFF' : C.gray,
          }}
        >
          {label}
        </span>
      )}
    </div>
  )
}
