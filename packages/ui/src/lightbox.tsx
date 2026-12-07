'use client'

/* SiteLightbox — portal dialog for viewing images: springy jg-dialog-pop
   entrance, body scroll-lock, Esc / backdrop close, round prev/next
   buttons, ← → arrow keys, counter chip. */

import * as React from 'react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { C } from './tokens'
import { DrawLoader } from './loader'

export type LightboxImage = string | { src: string; alt?: string }

export interface SiteLightboxProps {
  images: LightboxImage[]
  index: number
  onClose: () => void
  onPrev?: () => void
  onNext?: () => void
  alt?: string
  /* Optional content rendered below the image */
  footer?: React.ReactNode
  ariaLabel?: string
}

function LightboxPhoto({ src, alt, index }: { src: string; alt: string; index: number }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <div style={{ position: 'relative', minHeight: loaded ? undefined : 220 }}>
      {!loaded && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-hidden="true">
          <DrawLoader icon={index % 2 === 0 ? 'frame' : 'palette'} size={40} />
        </div>
      )}
      <img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        style={{
          display: 'block',
          margin: '0 auto',
          maxHeight: 'min(72vh, 640px)',
          maxWidth: '100%',
          objectFit: 'contain',
          opacity: loaded ? 1 : 0,
          transition: 'opacity 0.3s ease-out',
        }}
      />
    </div>
  )
}

export function SiteLightbox({ images, index, onClose, onPrev, onNext, alt, footer, ariaLabel }: SiteLightboxProps) {
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && onPrev) onPrev()
      if (e.key === 'ArrowRight' && onNext) onNext()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, onPrev, onNext])

  if (typeof document === 'undefined') return null
  const item = images[index]
  if (item == null) return null
  const src = typeof item === 'string' ? item : item.src
  const imgAlt = alt ?? (typeof item === 'string' ? '' : item.alt ?? '')

  return createPortal(
    <div className="jg-dialog-backdrop" style={{ zIndex: 3000 }} onClick={onClose}>
      <div
        className="jg-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel || imgAlt || 'Image viewer'}
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: 760, padding: 12 }}
      >
        <button type="button" className="jg-dialog-close" aria-label="Close" onClick={onClose} style={{ top: -14, right: -14 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        </button>

        <div style={{ position: 'relative', width: '100%', overflow: 'hidden', borderRadius: 14, background: C.offwhite }}>
          <LightboxPhoto key={src} src={src} alt={imgAlt} index={index} />
        </div>

        {images.length > 1 && (
          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <button type="button" className="jg-lb-nav" style={{ width: 40, height: 40 }} disabled={!onPrev} aria-label="Previous" onClick={onPrev}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M19 12H5M11 19l-7-7 7-7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <span className="jg-counter">
              {index + 1} / {images.length}
            </span>
            <button type="button" className="jg-lb-nav" style={{ width: 40, height: 40 }} disabled={!onNext} aria-label="Next" onClick={onNext}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        )}

        {footer}
      </div>
    </div>,
    document.body
  )
}
