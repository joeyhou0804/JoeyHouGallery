'use client'

/* Chunky pressable buttons — 3px brown border, hard 0 5px 0 shadow,
   press down on :active, brightness on hover, sliding arrow. */

import * as React from 'react'
import { C, DISPLAY, cx } from './tokens'

export type ChunkyButtonVariant = 'primary' | 'blue' | 'yellow' | 'green' | 'white'

const VARIANTS: Record<ChunkyButtonVariant, { bg: string; fg: string }> = {
  primary: { bg: C.red, fg: C.paper },
  blue: { bg: C.blue, fg: C.paper },
  yellow: { bg: C.yellow, fg: C.brown },
  green: { bg: C.green, fg: C.paper },
  white: { bg: C.paper, fg: C.brown },
}

/* White arrow that slides in on hover (hidden at rest, expands on hover of
   the nearest `jg-group` ancestor). dir='down' for load-more buttons. */
export function BtnArrow({ size = 15, dir = 'right' }: { size?: number; dir?: 'right' | 'down' }) {
  return (
    <span
      className="jg-btn-arrow"
      aria-hidden="true"
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', ['--aw' as never]: `${size + 10}px` }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {dir === 'down' ? (
          <path d="M12 5v14M5 13l7 7 7-7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    </span>
  )
}

export interface ChunkyButtonProps {
  variant?: ChunkyButtonVariant
  /* Renders an <a> when set, otherwise a <button> */
  href?: string
  small?: boolean
  arrow?: boolean
  dir?: 'right' | 'down'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  onClick?: React.MouseEventHandler
  target?: string
  rel?: string
  className?: string
  style?: React.CSSProperties
  children?: React.ReactNode
  label?: string
  'aria-label'?: string
}

export function ChunkyButton({
  variant = 'primary',
  href,
  small = false,
  arrow = true,
  dir = 'right',
  type = 'button',
  disabled,
  onClick,
  target,
  rel,
  className,
  style,
  children,
  label,
  'aria-label': ariaLabel,
}: ChunkyButtonProps) {
  const v = VARIANTS[variant]
  const cls = cx('jg-btn', 'jg-group', variant === 'white' && 'jg-btn-white', className)
  const st: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    whiteSpace: 'nowrap',
    borderRadius: 999,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    textDecoration: 'none',
    background: v.bg,
    color: v.fg,
    border: `3px solid ${C.brown}`,
    boxShadow: `0 5px 0 ${C.brown}`,
    padding: small ? '9px 22px' : '14px 30px',
    fontSize: small ? 14 : 16,
    fontFamily: DISPLAY,
    opacity: disabled ? 0.55 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer',
    ...style,
  }
  const inner = (
    <>
      {children ?? label}
      {arrow && <BtnArrow size={small ? 13 : 15} dir={dir} />}
    </>
  )
  if (href) {
    return (
      <a
        href={href}
        className={cls}
        style={st}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        aria-disabled={disabled || undefined}
        onClick={e => {
          if (disabled) {
            e.preventDefault()
            return
          }
          onClick?.(e)
        }}
      >
        {inner}
      </a>
    )
  }
  return (
    <button type={type} className={cls} style={st} onClick={onClick} disabled={disabled} aria-label={ariaLabel}>
      {inner}
    </button>
  )
}

/* ---------- IconButton — round chunky icon-only button ---------- */

export interface IconButtonProps {
  /* Required: used as aria-label */
  label: string
  href?: string
  onClick?: React.MouseEventHandler
  disabled?: boolean
  size?: number
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
  title?: string
}

export function IconButton({ label, href, onClick, disabled, size = 40, className, style, children, title }: IconButtonProps) {
  const cls = cx('jg-icon-btn', className)
  const st: React.CSSProperties = { width: size, height: size, ...style }
  if (href) {
    return (
      <a href={href} className={cls} style={st} aria-label={label} title={title} onClick={onClick}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={cls} style={st} aria-label={label} title={title} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}
