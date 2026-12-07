'use client'

/* Admin UI kit — same design language, calmer dialect. Form controls and
   interactions are styled by the adm-* classes in styles.css. */

import * as React from 'react'
import { forwardRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { C, DISPLAY, BODY, cx } from './tokens'
import { ChevronSvg } from './icons'
import { BtnArrow } from './buttons'

/* ---------- Btn — the workhorse chunky button ---------- */

export type BtnVariant = 'primary' | 'ghost' | 'danger' | 'subtle'
export type BtnSize = 'lg' | 'md' | 'sm' | 'xs'

const BTN_SIZES: Record<BtnSize, { padding: string; fontSize: number; shadow: number; arrow: number }> = {
  lg: { padding: '14px 30px', fontSize: 16, shadow: 5, arrow: 15 },
  md: { padding: '11px 24px', fontSize: 14, shadow: 5, arrow: 13 },
  sm: { padding: '9px 18px', fontSize: 13, shadow: 4, arrow: 12 },
  xs: { padding: '7px 14px', fontSize: 12, shadow: 3, arrow: 11 },
}

const BTN_VARIANTS: Record<BtnVariant, { bg: string; fg: string; border: string; cls: string }> = {
  primary: { bg: C.red, fg: '#FFFFFF', border: C.brown, cls: '' },
  ghost: { bg: '#FFFFFF', fg: C.brown, border: C.brown, cls: 'jg-btn-white' },
  danger: { bg: '#FFFFFF', fg: C.red, border: C.red, cls: 'adm-btn-danger' },
  subtle: { bg: C.offwhite, fg: C.brown, border: C.brown, cls: '' },
}

export interface BtnProps {
  variant?: BtnVariant
  size?: BtnSize
  href?: string
  type?: 'button' | 'submit' | 'reset'
  onClick?: React.MouseEventHandler
  disabled?: boolean
  /* Disables the button and shows an inline spinner before the label */
  loading?: boolean
  fullWidth?: boolean
  /* Append the slide-in arrow */
  arrow?: boolean
  /* Icon rendered before the label */
  icon?: React.ReactNode
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
  'aria-label'?: string
}

export function Btn({
  variant = 'primary',
  size = 'md',
  href,
  type = 'button',
  onClick,
  disabled,
  loading,
  fullWidth,
  arrow,
  icon,
  className,
  style,
  children,
  'aria-label': ariaLabel,
}: BtnProps) {
  const v = BTN_VARIANTS[variant]
  const s = BTN_SIZES[size]
  const isDisabled = disabled || loading
  const onColoredBg = variant === 'primary'
  const cls = cx('jg-btn', v.cls, arrow && 'jg-group', className)
  const st: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: icon || loading ? 8 : undefined,
    whiteSpace: 'nowrap',
    borderRadius: 999,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    textDecoration: 'none',
    background: v.bg,
    color: v.fg,
    border: `3px solid ${v.border}`,
    boxShadow: `0 ${s.shadow}px 0 ${C.brown}`,
    padding: s.padding,
    fontSize: s.fontSize,
    fontFamily: DISPLAY,
    opacity: isDisabled ? 0.55 : 1,
    cursor: isDisabled ? 'not-allowed' : 'pointer',
    width: fullWidth ? '100%' : undefined,
    ...style,
  }
  const inner = (
    <>
      {loading && (
        <span
          className="adm-spin"
          aria-hidden="true"
          style={onColoredBg ? { borderColor: 'rgba(255,255,255,0.35)', borderTopColor: '#FFFFFF' } : undefined}
        />
      )}
      {!loading && icon}
      {children}
      {arrow && <BtnArrow size={s.arrow} />}
    </>
  )
  if (href) {
    return (
      <a
        href={href}
        className={cls}
        style={st}
        aria-label={ariaLabel}
        aria-disabled={isDisabled || undefined}
        onClick={e => {
          if (isDisabled) {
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
    <button type={type} className={cls} style={st} onClick={onClick} disabled={isDisabled} aria-label={ariaLabel}>
      {inner}
    </button>
  )
}

/* ---------- IconBtn — small round icon-only button ---------- */

export function IconBtn({
  label,
  onClick,
  href,
  danger,
  disabled,
  size = 34,
  children,
  title,
}: {
  /* Required: used as aria-label */
  label: string
  onClick?: React.MouseEventHandler
  href?: string
  /* Resting state becomes red bg + white icon (default is white bg) */
  danger?: boolean
  disabled?: boolean
  size?: number
  children: React.ReactNode
  title?: string
}) {
  const cls = cx('adm-icon-btn', danger && 'adm-icon-btn-danger')
  const st: React.CSSProperties = { width: size, height: size }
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

/* ---------- Panel — big bordered surface (forms, sections) ---------- */

export function Panel({
  title,
  actions,
  pad = 20,
  tone = 'default',
  className,
  style,
  children,
}: {
  title?: React.ReactNode
  /* Right side of the header row (buttons etc.) */
  actions?: React.ReactNode
  pad?: number
  /* 'danger' = red border + red title, for destructive-zone sections */
  tone?: 'default' | 'danger'
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}) {
  const danger = tone === 'danger'
  return (
    <div
      className={className}
      style={{
        background: '#FFFFFF',
        border: `3px solid ${danger ? C.red : C.brown}`,
        borderRadius: 24,
        padding: pad,
        boxShadow: '0 14px 34px rgba(67, 47, 47, 0.12)',
        ...style,
      }}
    >
      {(title || actions) && (
        <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          {title && <h2 style={{ margin: 0, fontFamily: DISPLAY, fontWeight: 700, fontSize: 17, color: danger ? C.red : C.brown }}>{title}</h2>}
          {actions && <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>{actions}</div>}
        </div>
      )}
      {children}
    </div>
  )
}

/* ---------- Card — small soft surface ---------- */

export function Card({
  hoverable,
  className,
  style,
  children,
}: {
  /* Adds a hover lift (translateY(-3px) + stronger shadow) */
  hoverable?: boolean
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}) {
  return (
    <div
      className={cx(hoverable && 'adm-card-hover', className)}
      style={{ background: '#FFFFFF', borderRadius: 16, boxShadow: '0 8px 20px rgba(67, 47, 47, 0.10)', padding: 14, ...style }}
    >
      {children}
    </div>
  )
}

/* ---------- PageHeader — kicker + rotated title + actions, left-aligned ---------- */

export function PageHeader({
  kicker,
  title,
  accent,
  sub,
  actions,
  className,
  style,
}: {
  kicker?: string
  title: string
  /* Second headline line, rendered in red */
  accent?: string
  sub?: string
  actions?: React.ReactNode
  className?: string
  style?: React.CSSProperties
}) {
  const headline = (text: string, color: string, rotate: string) => (
    <span style={{ display: 'block', fontSize: 'clamp(1.9rem, 4.5vw, 2.8rem)', color, transform: `rotate(${rotate})` }}>{text}</span>
  )
  return (
    <div
      className={className}
      style={{
        marginBottom: 28,
        display: 'flex',
        flexWrap: 'wrap',
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 16,
        ...style,
      }}
    >
      <div>
        {kicker && (
          <p style={{ margin: '0 0 4px', textTransform: 'uppercase', fontFamily: DISPLAY, fontWeight: 700, fontSize: 12, color: C.red, letterSpacing: 3 }}>
            {kicker}
          </p>
        )}
        <h1 style={{ margin: 0, fontFamily: DISPLAY, fontWeight: 700, lineHeight: 1.02 }}>
          {accent ? (
            <>
              {headline(title, C.brown, '-1.2deg')}
              {headline(accent, C.red, '1deg')}
            </>
          ) : (
            headline(title, C.brown, '-1.2deg')
          )}
        </h1>
        {sub && <p style={{ margin: '8px 0 0', fontFamily: BODY, fontWeight: 600, fontSize: 14, color: C.gray }}>{sub}</p>}
      </div>
      {actions && <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>{actions}</div>}
    </div>
  )
}

/* ---------- Field — label + control + error/hint stack ---------- */

export function Field({
  label,
  required,
  error,
  hint,
  children,
  htmlFor,
  className,
  style,
}: {
  label?: string
  required?: boolean
  error?: string
  hint?: string
  children: React.ReactNode
  htmlFor?: string
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <div className={className} style={{ display: 'flex', flexDirection: 'column', gap: 6, ...style }}>
      {label && (
        <label
          htmlFor={htmlFor}
          style={{ textTransform: 'uppercase', fontFamily: DISPLAY, fontWeight: 600, fontSize: 12.5, letterSpacing: '0.05em', color: C.brown }}
        >
          {label}
          {required && <span style={{ color: C.red }}> *</span>}
        </label>
      )}
      {children}
      {error ? (
        <span role="alert" style={{ fontFamily: BODY, fontWeight: 700, fontSize: 12, color: C.red }}>
          {error}
        </span>
      ) : hint ? (
        <span style={{ fontFamily: BODY, fontWeight: 600, fontSize: 12, color: C.gray }}>{hint}</span>
      ) : null}
    </div>
  )
}

/* ---------- Form controls (styling lives in styles.css adm-*) ---------- */

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, style, ...rest },
  ref
) {
  return <input ref={ref} className={cx('adm-input', className)} style={style} {...rest} />
})

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className, style, rows = 3, ...rest },
  ref
) {
  return <textarea ref={ref} rows={rows} className={cx('adm-textarea', className)} style={style} {...rest} />
})

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className, style, children, ...rest },
  ref
) {
  return (
    <div style={{ position: 'relative' }}>
      <select ref={ref} className={cx('adm-select', className)} style={style} {...rest}>
        {children}
      </select>
      <span
        aria-hidden="true"
        style={{ pointerEvents: 'none', position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', lineHeight: 0 }}
      >
        <ChevronSvg size={14} color={C.brown} strokeWidth={3.2} />
      </span>
    </div>
  )
})

export const Checkbox = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { label?: string; description?: string }
>(function Checkbox({ label, description, className, disabled, ...rest }, ref) {
  const input = <input ref={ref} type="checkbox" className={cx('adm-check', className)} disabled={disabled} {...rest} />
  if (!label && !description) return input
  return (
    <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: disabled ? 'not-allowed' : 'pointer' }}>
      <span style={{ marginTop: 2, display: 'inline-flex' }}>{input}</span>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {label && <span style={{ fontFamily: BODY, fontWeight: 600, fontSize: 14, color: C.brown }}>{label}</span>}
        {description && <span style={{ fontFamily: BODY, fontWeight: 600, fontSize: 12, color: C.gray }}>{description}</span>}
      </span>
    </label>
  )
})

/* ---------- Toggle — controlled pill switch (styled via adm-toggle) ---------- */

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  disabled?: boolean
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label || 'Toggle'}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx('adm-toggle', checked && 'adm-toggle-on')}
      >
        <span aria-hidden="true" className="adm-toggle-thumb" />
      </button>
      {label && (
        <span
          onClick={() => !disabled && onChange(!checked)}
          style={{
            fontFamily: BODY,
            fontWeight: 600,
            fontSize: 14,
            color: C.brown,
            cursor: disabled ? 'not-allowed' : 'pointer',
            userSelect: 'none',
          }}
        >
          {label}
        </span>
      )}
    </div>
  )
}

/* ---------- Alert — inline status banner ---------- */

const ALERT_TONES = {
  error: { bg: '#FDECEA', border: C.red, fg: C.red },
  success: { bg: '#EAF6EB', border: C.green, fg: '#2C7A30' },
  info: { bg: '#E9F4FB', border: C.blue, fg: '#0B6C96' },
} as const

export type AlertTone = keyof typeof ALERT_TONES

function AlertGlyph({ tone }: { tone: AlertTone }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.6" />
      {tone === 'error' && <path d="M12 7v6M12 16.5v.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />}
      {tone === 'success' && <path d="M8 12.5l2.8 2.8L16.5 9" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />}
      {tone === 'info' && <path d="M12 11v5M12 7.5v.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />}
    </svg>
  )
}

export function Alert({ tone, children, onClose }: { tone: AlertTone; children: React.ReactNode; onClose?: () => void }) {
  const t = ALERT_TONES[tone]
  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        borderRadius: 16,
        background: t.bg,
        border: `2.5px solid ${t.border}`,
        color: t.fg,
        padding: '12px 16px',
        fontFamily: BODY,
        fontWeight: 700,
        fontSize: 13,
        lineHeight: 1.45,
      }}
    >
      <AlertGlyph tone={tone} />
      <div style={{ minWidth: 0, flex: 1 }}>{children}</div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss"
          style={{ background: 'none', border: 'none', padding: 2, cursor: 'pointer', color: t.fg, opacity: 0.7, lineHeight: 0, flexShrink: 0 }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  )
}

/* ---------- Modal / ConfirmModal — springy centered dialogs ---------- */

function useDialogLifecycle(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = 430,
  footer,
}: {
  open: boolean
  onClose: () => void
  title?: React.ReactNode
  children: React.ReactNode
  maxWidth?: number
  /* Right-aligned action row, separated by a top border */
  footer?: React.ReactNode
}) {
  useDialogLifecycle(open, onClose)
  if (!open || typeof document === 'undefined') return null
  return createPortal(
    <div className="jg-dialog-backdrop" onClick={onClose}>
      <div
        className="jg-dialog"
        role="dialog"
        aria-modal="true"
        onClick={e => e.stopPropagation()}
        style={{ maxWidth, width: '100%' }}
      >
        <button type="button" className="jg-dialog-close" aria-label="Close" onClick={onClose}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        </button>
        {title && (
          <h2 style={{ margin: '0 0 12px', paddingRight: 40, fontFamily: DISPLAY, fontWeight: 700, fontSize: 18, color: C.brown }}>
            {title}
          </h2>
        )}
        {children}
        {footer && (
          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', gap: 12, borderTop: '1px solid #EFE9DE', paddingTop: 16 }}>
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  loading,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  loading?: boolean
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      footer={
        <>
          <Btn variant="ghost" size="sm" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Btn>
          <Btn variant="danger" size="sm" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Btn>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '8px 4px', textAlign: 'center' }}>
        <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="27" fill={C.red} stroke={C.brown} strokeWidth="4" />
          <path d="M32 18v18" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
          <circle cx="32" cy="45" r="3.5" fill="#FFFFFF" />
        </svg>
        <p style={{ margin: 0, fontFamily: DISPLAY, fontWeight: 700, fontSize: 18, color: C.brown }}>{title}</p>
        <p style={{ margin: 0, fontFamily: BODY, fontWeight: 600, fontSize: 14, color: C.gray }}>{message}</p>
      </div>
    </Modal>
  )
}

/* ---------- Drawer — right slide-over panel ---------- */

export function Drawer({
  open,
  onClose,
  title,
  children,
  width = 520,
}: {
  open: boolean
  onClose: () => void
  title?: React.ReactNode
  children: React.ReactNode
  width?: number
}) {
  useDialogLifecycle(open, onClose)
  if (!open || typeof document === 'undefined') return null
  return createPortal(
    <>
      <div className="adm-drawer-backdrop" onClick={onClose} />
      <div className="adm-drawer" role="dialog" aria-modal="true" style={{ width: `min(${width}px, 94vw)` }}>
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            background: '#FFFFFF',
            borderBottom: '2px solid #EFE9DE',
            padding: '14px 20px',
          }}
        >
          {title ? <h2 style={{ margin: 0, fontFamily: DISPLAY, fontWeight: 700, fontSize: 18, color: C.brown }}>{title}</h2> : <span />}
          <IconBtn label="Close" onClick={onClose}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
          </IconBtn>
        </div>
        <div style={{ padding: 20 }}>{children}</div>
      </div>
    </>,
    document.body
  )
}

/* ---------- TableWrap — bordered, rounded, horizontally scrollable ---------- */

export function TableWrap({ children, className, style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={className}
      style={{
        background: '#FFFFFF',
        border: `3px solid ${C.brown}`,
        borderRadius: 24,
        boxShadow: '0 14px 34px rgba(67, 47, 47, 0.12)',
        padding: 8,
        overflow: 'hidden',
        ...style,
      }}
    >
      <div style={{ overflowX: 'auto' }}>{children}</div>
    </div>
  )
}

/* ---------- Chip — small tinted pill label ---------- */

const CHIP_TONES = {
  default: { bg: C.offwhite, fg: C.brown },
  red: { bg: '#FDECEA', fg: C.red },
  green: { bg: '#EAF6EB', fg: '#2C7A30' },
  blue: { bg: '#E9F4FB', fg: '#0B6C96' },
  yellow: { bg: '#FFF6D6', fg: '#8A7113' },
  gray: { bg: '#EFEBE4', fg: C.gray },
} as const

export function Chip({ tone = 'default', children }: { tone?: keyof typeof CHIP_TONES; children: React.ReactNode }) {
  const t = CHIP_TONES[tone]
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        whiteSpace: 'nowrap',
        borderRadius: 999,
        background: t.bg,
        color: t.fg,
        border: `2px solid ${t.fg}`,
        padding: '4px 12px',
        fontFamily: DISPLAY,
        fontWeight: 700,
        fontSize: 11.5,
        letterSpacing: '0.03em',
      }}
    >
      {children}
    </span>
  )
}

/* ---------- Pagination ---------- */

function PageChevron({ dir, double = false }: { dir: 'left' | 'right'; double?: boolean }) {
  const d = dir === 'left' ? 'M14 6l-6 6 6 6' : 'M10 6l6 6-6 6'
  const d2 = dir === 'left' ? 'M20 6l-6 6 6 6' : 'M4 6l6 6-6 6'
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {double && <path d={d2} stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
      <path d={d} stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  className,
}: {
  /* 1-based current page */
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
  pageSizeOptions?: number[]
  className?: string
}) {
  if (total === 0) return null
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.max(1, Math.min(page, totalPages))
  const go = (p: number) => onPageChange(Math.max(1, Math.min(totalPages, p)))
  return (
    <div className={className} style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button type="button" className="adm-page-btn" onClick={() => go(1)} disabled={current <= 1} aria-label="First page">
          <PageChevron dir="left" double />
        </button>
        <button type="button" className="adm-page-btn" onClick={() => go(current - 1)} disabled={current <= 1} aria-label="Previous page">
          <PageChevron dir="left" />
        </button>
        <button type="button" className="adm-page-btn" onClick={() => go(current + 1)} disabled={current >= totalPages} aria-label="Next page">
          <PageChevron dir="right" />
        </button>
        <button type="button" className="adm-page-btn" onClick={() => go(totalPages)} disabled={current >= totalPages} aria-label="Last page">
          <PageChevron dir="right" double />
        </button>
      </div>
      <span style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 13, color: C.brown }}>
        Page {current} of {totalPages}
        <span style={{ fontFamily: BODY, fontWeight: 600, color: C.gray }}> ({total} total)</span>
      </span>
      {onPageSizeChange && (
        <div style={{ width: 124 }}>
          <Select value={pageSize} onChange={e => onPageSizeChange(Number(e.target.value))} aria-label="Rows per page">
            {pageSizeOptions.map(n => (
              <option key={n} value={n}>
                {n} / page
              </option>
            ))}
          </Select>
        </div>
      )}
    </div>
  )
}
