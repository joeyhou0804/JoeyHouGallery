'use client'

/* CharacterFloat — floating character-art wrapper for transparent cutout
   images (PNG/WebP) that hover over section edges. Gentle jg-float bob +
   soft drop-shadow; fades in once loaded. */

import * as React from 'react'
import { useEffect, useRef, useState } from 'react'
import { cx } from './tokens'

export interface CharacterFloatProps {
  src: string
  alt?: string
  /* Display width in px (height stays intrinsic) */
  size?: number
  /* Float animation delay in seconds (staggers multiple characters) */
  delay?: number
  /* Resting rotation in degrees */
  rotation?: number
  eager?: boolean
  /* Override the drop-shadow filter */
  shadow?: string
  className?: string
  style?: React.CSSProperties
}

export function CharacterFloat({ src, alt = '', size = 220, delay = 0, rotation = 0, eager = false, shadow, className, style }: CharacterFloatProps) {
  const [loaded, setLoaded] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  useEffect(() => {
    setLoaded(imgRef.current?.complete ?? false)
  }, [src])

  return (
    <span
      className={cx('jg-float', className)}
      aria-hidden={alt === '' || undefined}
      style={{
        display: 'inline-block',
        lineHeight: 0,
        ['--r' as never]: `${rotation}deg`,
        animationDelay: `${delay}s`,
        ...style,
      }}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={size}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        onLoad={() => setLoaded(true)}
        style={{
          width: size,
          height: 'auto',
          display: 'block',
          filter: shadow ?? 'var(--jg-char-shadow)',
          opacity: loaded ? 1 : 0,
          transition: 'opacity 0.45s ease-out',
        }}
      />
    </span>
  )
}
