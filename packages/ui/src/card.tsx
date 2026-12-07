/* Cards — white chunky surfaces. SiteCard: bordered rounded card with a
   hover lift + straighten (tilt via the --tilt CSS var). PolaroidCard:
   square photo face + caption + year chip. */

import * as React from 'react'
import { C, BODY, cx } from './tokens'
import { ContentImage } from './image'
import { HighlightLabel } from './typography'
import { StarSvg } from './icons'

export interface SiteCardProps {
  title: string
  /* Small meta line under the title */
  meta?: string
  metaIcon?: React.ReactNode
  image?: string | null
  imageAlt?: string
  href?: string
  onClick?: () => void
  /* Resting rotation in degrees; the card straightens on hover */
  tilt?: number
  /* Placeholder variety / eager-loading hint (see ContentImage) */
  index?: number
  /* Extra content rendered below the title/meta (e.g. tags) */
  children?: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

export function SiteCard({
  title,
  meta,
  metaIcon,
  image,
  imageAlt,
  href,
  onClick,
  tilt = 0,
  index = 0,
  children,
  className,
  style,
}: SiteCardProps) {
  const inner = (
    <>
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '4 / 3',
          borderRadius: 13,
          overflow: 'hidden',
          background: C.offwhite,
          flexShrink: 0,
        }}
      >
        {image ? (
          <ContentImage src={image} alt={imageAlt ?? title} index={index} eager={index < 4} imgClassName="jg-card-img" fill />
        ) : (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.gold }}>
            <StarSvg size={40} color={C.gold} strokeWidth={2.2} />
          </div>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 6px 6px', minWidth: 0 }}>
        <HighlightLabel fontSize="clamp(0.95rem, 1.6vw, 1.08rem)">{title}</HighlightLabel>
        {meta && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }} title={meta}>
            {metaIcon}
            <span
              style={{
                fontFamily: BODY,
                fontSize: 13,
                color: C.gray,
                fontWeight: 600,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {meta}
            </span>
          </span>
        )}
        {children}
      </div>
    </>
  )

  const cls = cx('jg-card', href && 'jg-group', className)
  const st = {
    display: 'block',
    background: C.paper,
    borderRadius: 20,
    border: `3px solid ${C.brown}`,
    padding: 10,
    textDecoration: 'none',
    color: 'inherit',
    boxShadow: '0 10px 24px rgba(67, 47, 47, 0.12)',
    ['--tilt' as never]: `${tilt}deg`,
    ...style,
  } as React.CSSProperties

  if (href) {
    return (
      <a href={href} className={cls} style={st} onClick={onClick}>
        {inner}
      </a>
    )
  }
  return (
    <div className={cls} style={st} onClick={onClick}>
      {inner}
    </div>
  )
}

/* ---------- PolaroidCard — square photo face + caption + year chip ---------- */

export interface PolaroidCardProps {
  image?: string | null
  imageAlt?: string
  caption: string
  /* Small chip on the photo's bottom-right corner (e.g. a year) */
  year?: string
  href?: string
  onClick?: () => void
  tilt?: number
  index?: number
  className?: string
  style?: React.CSSProperties
}

export function PolaroidCard({
  image,
  imageAlt,
  caption,
  year,
  href,
  onClick,
  tilt = 0,
  index = 0,
  className,
  style,
}: PolaroidCardProps) {
  const inner = (
    <div
      className="jg-drum-inner"
      style={{ background: C.paper, borderRadius: 16, padding: 10, paddingBottom: 14, boxShadow: '0 10px 24px rgba(67, 47, 47, 0.12)' }}
    >
      <div style={{ position: 'relative', width: '100%', aspectRatio: '1 / 1', borderRadius: 10, overflow: 'hidden', background: C.offwhite }}>
        {image ? (
          <ContentImage src={image} alt={imageAlt ?? caption} index={index} eager={index < 4} imgClassName="jg-card-img" fill />
        ) : (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <StarSvg size={36} color={C.gold} strokeWidth={2.2} />
          </div>
        )}
        {year && (
          <span
            style={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              whiteSpace: 'nowrap',
              borderRadius: 999,
              padding: '2px 8px',
              background: 'rgba(255,255,255,0.94)',
              border: `2px solid ${C.brown}`,
              fontFamily: BODY,
              fontSize: 10,
              color: C.brown,
              fontWeight: 700,
            }}
          >
            {year}
          </span>
        )}
      </div>
      <div style={{ marginTop: 12, padding: '0 4px' }}>
        <HighlightLabel fontSize={13}>{caption}</HighlightLabel>
      </div>
    </div>
  )

  const st = {
    display: 'block',
    textDecoration: 'none',
    color: 'inherit',
    ['--tilt' as never]: `${tilt}deg`,
    ...style,
  } as React.CSSProperties

  if (href) {
    return (
      <a href={href} className={cx('jg-card', 'jg-group', className)} style={st} onClick={onClick}>
        {inner}
      </a>
    )
  }
  return (
    <div className={cx('jg-card', className)} style={st} onClick={onClick}>
      {inner}
    </div>
  )
}
