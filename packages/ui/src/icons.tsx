/* Inline SVG icon set — 24x24 grid, stroke currentColor, round caps.
   All icons are presentational (aria-hidden) and sized via the `size` prop. */

import * as React from 'react'
import { cx } from './tokens'

export interface IconProps {
  size?: number
  color?: string
  strokeWidth?: number
  className?: string
  style?: React.CSSProperties
}

function base({ size = 24, color = 'currentColor', strokeWidth = 2.6, className, style }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': true as const,
    className: cx('jg-icon', className),
    style: { color, flexShrink: 0, ...style },
    strokeWidth,
  }
}

function Stroke({
  paths,
  circles,
  fillPaths,
  ...props
}: IconProps & { paths: string[]; circles?: Array<[number, number, number]>; fillPaths?: string[] }) {
  const b = base(props)
  return (
    <svg width={b.width} height={b.height} viewBox={b.viewBox} fill="none" aria-hidden={b['aria-hidden']} className={b.className} style={b.style}>
      {paths.map((d, i) => (
        <path key={i} d={d} stroke="currentColor" strokeWidth={b.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {circles?.map(([cx, cy, r], i) => (
        <circle key={`c${i}`} cx={cx} cy={cy} r={r} stroke="currentColor" strokeWidth={b.strokeWidth} />
      ))}
      {fillPaths?.map((d, i) => (
        <path key={`f${i}`} d={d} fill="currentColor" stroke="none" />
      ))}
    </svg>
  )
}

export function ArrowSvg(props: IconProps) {
  return <Stroke paths={['M5 12h14M13 5l7 7-7 7']} {...props} />
}

export function StarSvg(props: IconProps) {
  return <Stroke paths={['M12 3.6l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z']} {...props} />
}

export function SparkleSvg(props: IconProps) {
  return <Stroke paths={['M12 3.4l2 5.5 5.6 2.1-5.5 2-2.1 5.6-2-5.5-5.6-2.1 5.5-2z']} {...props} />
}

export function PaletteSvg(props: IconProps) {
  return (
    <Stroke
      paths={[
        'M12 3.8c4.8 0 8.2 3.3 8.2 7.3 0 2.5-1.8 4.3-4.3 4.3h-1.9c-1 0-1.6.7-1.6 1.5 0 .5.2.8.5 1.1.3.4.5.8.5 1.3 0 1-.8 1.6-1.8 1.6C7 21 3.7 17.4 3.7 12.7 3.7 7.8 7.3 3.8 12 3.8z',
      ]}
      fillPaths={['M8.2 8.4a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z', 'M12 6.9a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z', 'M15.8 8.4a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z']}
      {...props}
    />
  )
}

export function FrameSvg(props: IconProps) {
  return <Stroke paths={['M4.5 5.5h15v13h-15z', 'M7.5 15.5l2.8-3.3 2.3 2.7 1.9-2.1 2 2.7']} circles={[[8.6, 8.9, 1.3]]} {...props} />
}

export function ControllerSvg(props: IconProps) {
  return (
    <Stroke
      paths={[
        'M7.6 7.6h8.8c2.7 0 4.4 2.1 4.4 5 0 2.2-1.2 4.2-2.8 4.2-1 0-1.8-.6-2.5-1.5-.6-.8-1.1-1.2-1.9-1.2h-3.2c-.8 0-1.3.4-1.9 1.2-.7.9-1.5 1.5-2.5 1.5-1.6 0-2.8-2-2.8-4.2 0-2.9 1.7-5 4.4-5z',
        'M7.8 10.4v3.2M6.2 12h3.2',
      ]}
      fillPaths={['M15.6 10.3a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3z', 'M17.9 12.7a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3z']}
      {...props}
    />
  )
}

export function PlaySvg(props: IconProps) {
  return <Stroke paths={['M8.5 5.8l9.5 6.2-9.5 6.2z']} {...props} />
}

export function PencilSvg(props: IconProps) {
  return <Stroke paths={['M4.2 19.8l.9-3.7L15.6 5.6a2 2 0 0 1 2.8 0l0 0a2 2 0 0 1 0 2.8L7.9 18.9l-3.7.9z', 'M13.6 7.6l2.8 2.8']} {...props} />
}

export function BookSvg(props: IconProps) {
  return <Stroke paths={['M4.2 6.2C6.3 4.7 9 4.6 12 6.2c3-1.6 5.7-1.5 7.8 0v12.4c-2.1-1.5-4.8-1.6-7.8 0-3-1.6-5.7-1.5-7.8 0z', 'M12 6.2v12.4']} {...props} />
}

export function CameraSvg(props: IconProps) {
  return <Stroke paths={['M8.3 6.8l1.3-2.3h4.8l1.3 2.3', 'M4 6.8h16a1.5 1.5 0 0 1 1.5 1.5v10.2a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5V8.3A1.5 1.5 0 0 1 4 6.8z']} circles={[[12, 13.2, 3.4]]} {...props} />
}

export function PinSvg(props: IconProps) {
  return <Stroke paths={['M12 21.2s-6.6-6.3-6.6-11a6.6 6.6 0 1 1 13.2 0c0 4.7-6.6 11-6.6 11z']} circles={[[12, 10, 2.4]]} {...props} />
}

export function HomeSvg(props: IconProps) {
  return <Stroke paths={['M3.8 11.2L12 4l8.2 7.2', 'M6.2 10.2V20h11.6v-9.8', 'M10 20v-4.8h4V20']} {...props} />
}

export function SearchSvg(props: IconProps) {
  return <Stroke paths={['M15.8 15.8L21 21']} circles={[[10.5, 10.5, 6.6]]} {...props} />
}

export function CloseSvg(props: IconProps) {
  return <Stroke paths={['M6 6l12 12M18 6L6 18']} {...props} />
}

export function MenuSvg(props: IconProps) {
  return <Stroke paths={['M4 7h16M4 12h16M4 17h16']} {...props} />
}

export function PlusSvg(props: IconProps) {
  return <Stroke paths={['M12 5v14M5 12h14']} {...props} />
}

export function TrashSvg(props: IconProps) {
  return (
    <Stroke
      paths={[
        'M4.8 7h14.4',
        'M9.6 7V5.4c0-.8.6-1.4 1.4-1.4h2c.8 0 1.4.6 1.4 1.4V7',
        'M7 7l.7 11.6c.1 1 .9 1.9 2 1.9h4.6c1.1 0 1.9-.9 2-1.9L17 7',
        'M10.2 10.8v5.6M13.8 10.8v5.6',
      ]}
      {...props}
    />
  )
}

export function EditSvg(props: IconProps) {
  return <Stroke paths={['M4.2 19.8l.9-3.7L16.2 5a2.05 2.05 0 0 1 2.9 0l0 0a2.05 2.05 0 0 1 0 2.9L8 19l-3.8.8z', 'M14.3 6.9l2.9 2.9']} {...props} />
}

export function UploadSvg(props: IconProps) {
  return <Stroke paths={['M12 15.8V4.4', 'M6.6 9.6L12 4.2l5.4 5.4', 'M4.4 15.8v3a1.6 1.6 0 0 0 1.6 1.6h12a1.6 1.6 0 0 0 1.6-1.6v-3']} {...props} />
}

export function CheckSvg(props: IconProps) {
  return <Stroke paths={['M5 12.6l4.4 4.4L19 7.4']} {...props} />
}

export function ChevronSvg({ dir = 'down', ...props }: IconProps & { dir?: 'down' | 'up' | 'left' | 'right' }) {
  const rotate = dir === 'down' ? 0 : dir === 'up' ? 180 : dir === 'left' ? 90 : -90
  return (
    <Stroke
      paths={['M6 9.2l6 6 6-6']}
      {...props}
      style={{ transform: `rotate(${rotate}deg)`, transformOrigin: '50% 50%', ...props.style }}
    />
  )
}

export function ExternalSvg(props: IconProps) {
  return <Stroke paths={['M14 4.2h5.8V10', 'M19.6 4.4L11 13', 'M18.8 13.6V18a1.8 1.8 0 0 1-1.8 1.8H6A1.8 1.8 0 0 1 4.2 18V7a1.8 1.8 0 0 1 1.8-1.8h4.4']} {...props} />
}

export function YoutubeSvg(props: IconProps) {
  return (
    <Stroke
      paths={[
        'M3.6 8.9c0-1.8 1.4-3 3.1-3.2 1.6-.2 3.4-.3 5.3-.3s3.7.1 5.3.3c1.7.2 3.1 1.4 3.1 3.2.1 1 .2 2 .2 3.1s-.1 2.1-.2 3.1c0 1.8-1.4 3-3.1 3.2-1.6.2-3.4.3-5.3.3s-3.7-.1-5.3-.3c-1.7-.2-3.1-1.4-3.1-3.2-.1-1-.2-2-.2-3.1s.1-2.1.2-3.1z',
      ]}
      fillPaths={['M10.2 9.3l4.3 2.7-4.3 2.7z']}
      {...props}
    />
  )
}

export function FileSvg(props: IconProps) {
  return <Stroke paths={['M6.6 3.6h6.6l5.2 5.2v11.6H6.6z', 'M13.2 3.6v5.2h5.2']} {...props} />
}
