'use client'

/* ContentImage — plain <img> (no next/image, works in any app) with a
   playful loading placeholder: alternating shimmer sweep / diagonal
   stripes + a draw-in doodle icon, cycling by `index` so a row of loading
   cards never looks like identical gray boxes. */

import * as React from 'react'
import { useEffect, useRef, useState } from 'react'
import { C, cx } from './tokens'
import { DrawLoader, type DrawLoaderIcon } from './loader'

const IMG_PH_ICONS: DrawLoaderIcon[] = ['palette', 'frame', 'star', 'camera']

export interface ContentImageProps {
  src: string
  alt: string
  /* Picks the placeholder variety and staggers the shimmer */
  index?: number
  eager?: boolean
  draggable?: boolean
  /* Fill the (relative-positioned) parent instead of sizing by ratio */
  fill?: boolean
  /* Aspect ratio of the wrapper, e.g. '1 / 1', '4 / 3' (ignored with fill) */
  ratio?: string
  /* Chunky brown frame around the image */
  frame?: boolean
  iconSize?: number
  className?: string
  style?: React.CSSProperties
  imgClassName?: string
  imgStyle?: React.CSSProperties
  onLoad?: () => void
}

export function ContentImage({
  src,
  alt,
  index = 0,
  eager = false,
  draggable = false,
  fill = false,
  ratio,
  frame = false,
  iconSize = 32,
  className,
  style,
  imgClassName,
  imgStyle,
  onLoad,
}: ContentImageProps) {
  const [loaded, setLoaded] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  // Already-cached images can complete before React attaches onLoad;
  // re-check (and reset) when the src changes
  useEffect(() => {
    setLoaded(imgRef.current?.complete ?? false)
  }, [src])

  const shimmer = index % 2 === 0
  const icon = IMG_PH_ICONS[index % IMG_PH_ICONS.length] ?? 'star'

  return (
    <div
      className={cx(frame && 'jg-frame', className)}
      style={{
        position: 'relative',
        overflow: 'hidden',
        ...(fill ? { position: 'absolute' as const, inset: 0 } : ratio ? { aspectRatio: ratio } : null),
        width: '100%',
        ...style,
      }}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            background: shimmer
              ? C.offwhite
              : `repeating-linear-gradient(-45deg, ${C.offwhite}, ${C.offwhite} 9px, #EDE8DC 9px, #EDE8DC 18px)`,
          }}
        >
          {shimmer && <span className="jg-img-shimmer" style={{ animationDelay: `${(index % 4) * 0.22}s` }} />}
          <span style={{ opacity: 0.4 }}>
            <DrawLoader icon={icon} size={iconSize} />
          </span>
        </div>
      )}
      <div
        className="jg-img-fade"
        style={{ position: 'absolute', inset: 0, opacity: loaded ? 1 : 0, transition: 'opacity 0.45s ease-out' }}
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={draggable}
          onLoad={() => {
            setLoaded(true)
            onLoad?.()
          }}
          className={imgClassName}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...imgStyle }}
        />
      </div>
    </div>
  )
}
