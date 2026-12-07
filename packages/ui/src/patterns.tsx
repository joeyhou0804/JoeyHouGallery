"use client";

/* PatternBg — tone-on-tone doodle patterns (SVG <pattern> tiles).
   Gallery-themed doodles: paint palette, picture frame, star, game
   controller, play triangle, pencil, book, camera, sparkle.
   StripeBg — diagonal stripes texture. */

import * as React from "react";
import { useEffect, useState } from "react";
import { C } from "./tokens";

export type PatternVariant =
  | "gallery"
  | "play"
  | "create"
  | "minimal"
  | "portfolio";

export interface PatternBgProps {
  /* Unique id for the SVG <pattern> (must be unique per page) */
  id: string;
  variant?: PatternVariant;
  /* Doodle stroke color (usually #fff on colored sections) */
  color?: string;
  opacity?: number;
  /* Extra patternTransform scale; mobile auto-scales 0.62 unless set */
  scale?: number;
  className?: string;
  style?: React.CSSProperties;
}

/* Doodle glyphs, drawn on a ~44px grid, stroke style set by the group */
const DOODLE = {
  palette: (
    <>
      <path d="M0 -20 C 11 -20 20 -12 20 -2 C 20 4.5 16 8.5 9.5 8.5 L 6 8.5 C 3.5 8.5 2 9.6 2 11.6 C 2 12.6 2.3 13.2 2.8 13.8 C 3.4 14.5 3.9 15.3 3.9 16.3 C 3.9 18.2 2.3 19.5 0.2 19.4 C -10.8 19 -20 10.5 -20 -0.5 C -20 -11.5 -11 -20 0 -20 Z" />
      <circle
        cx="-8"
        cy="-7"
        r="2.2"
        style={{ fill: "currentColor", stroke: "none" }}
      />
      <circle
        cx="0"
        cy="-11"
        r="2.2"
        style={{ fill: "currentColor", stroke: "none" }}
      />
      <circle
        cx="8"
        cy="-7"
        r="2.2"
        style={{ fill: "currentColor", stroke: "none" }}
      />
    </>
  ),
  frame: (
    <>
      <rect x="-20" y="-16" width="40" height="32" rx="5" />
      <path d="M-12 8 L -4 -2 L 2 5 L 7 -1 L 13 8" />
      <circle cx="-9" cy="-7" r="2.4" />
    </>
  ),
  star: (
    <path d="M0 -19 L 5.4 -6.4 L 19 -5.6 L 8.6 3.2 L 11.8 16.6 L 0 9.6 L -11.8 16.6 L -8.6 3.2 L -19 -5.6 L -5.4 -6.4 Z" />
  ),
  controller: (
    <>
      <path d="M-13 -8 L 13 -8 C 19 -8 22.5 -4 22.5 1.5 C 22.5 6 20.5 9.5 17.5 9.5 C 15.5 9.5 14 8.2 12.6 6.6 C 11.7 5.5 10.8 4.9 9.6 4.9 L -9.6 4.9 C -10.8 4.9 -11.7 5.5 -12.6 6.6 C -14 8.2 -15.5 9.5 -17.5 9.5 C -20.5 9.5 -22.5 6 -22.5 1.5 C -22.5 -4 -19 -8 -13 -8 Z" />
      <path d="M-13 -3 L -13 3 M-16 0 L -10 0" />
      <path d="M13 -2.5 L 13.01 -2.5 M16.5 1.5 L 16.51 1.5" strokeWidth="6" />
    </>
  ),
  play: <path d="M-8 -12 L 12 0 L -8 12 Z" />,
  pencil: (
    <>
      <path d="M-14 14 L -11 6 L 8 -13 C 9.6 -14.6 12 -14.6 13.6 -13 L 14 -12.6 C 15.6 -11 15.6 -8.6 14 -7 L -5 12 L -14 14 Z" />
      <path d="M5 -10 L 11 -4" />
    </>
  ),
  book: (
    <>
      <path d="M-20 -10 C -13 -14 -6 -14 0 -10 C 6 -14 13 -14 20 -10 L 20 12 C 13 8 6 8 0 12 C -6 8 -13 8 -20 12 Z" />
      <path d="M0 -10 L 0 12" />
    </>
  ),
  camera: (
    <>
      <rect x="-19" y="-10" width="38" height="26" rx="6" />
      <path d="M-8 -10 L -5 -15 L 5 -15 L 8 -10" />
      <circle cx="0" cy="3" r="6.5" />
    </>
  ),
  sparkle: (
    <path d="M0 -14 L 3.8 -3.8 L 14 0 L 3.8 3.8 L 0 14 L -3.8 3.8 L -14 0 L -3.8 -3.8 Z" />
  ),
  dot: <circle r="4.5" style={{ fill: "currentColor", stroke: "none" }} />,
};

// Consistent icon sizes; placements below form a larger, scattered repeat.
const PORTFOLIO_DOODLES = [
  { scale: 1, art: <> {DOODLE.palette} </> },
  {
    scale: 0.9,
    art: (
      <>
        {" "}
        <rect x="-23" y="-18" width="46" height="36" rx="4" />
        <path d="M-23 -8 H23 M-16 -13 H-15 M-10 -13 H-9 M-4 -13 H-3 M-9 -1 L-15 5 L-9 11 M9 -1 L15 5 L9 11 M3 -2 L-3 12" />{" "}
      </>
    ),
  },
  { scale: 1, art: <> {DOODLE.book} </> },
  { scale: 1, art: <> {DOODLE.frame} </> },
  {
    scale: 0.85,
    art: (
      <>
        {" "}
        <rect x="-22" y="-12" width="44" height="31" rx="3" />
        <path d="M-22 -12 L-24 -22 L18 -30 L20 -20 Z M-13 -24 L-7 -16 M0 -27 L6 -19 M-5 -3 L9 5 L-5 13 Z" />{" "}
      </>
    ),
  },
  { scale: 1.35, art: <> {DOODLE.pencil} </> },
  { scale: 1, art: <> {DOODLE.camera} </> },
  {
    scale: 0.85,
    art: (
      <>
        {" "}
        <path d="M-17 -25 H7 L18 -14 V25 H-17 Z M7 -25 V-14 H18 M-9 -5 H9 M-9 3 H9 M-9 11 H4 M-9 19 H8" />{" "}
      </>
    ),
  },
  {
    scale: 0.85,
    art: (
      <>
        {" "}
        <rect x="-17" y="-25" width="34" height="50" rx="6" />
        <path d="M-5 -20 H5 M-5 20 H5 M-9 -10 H-2 V-3 H-9 Z M3 -10 H10 V-3 H3 Z M-9 3 H-2 V10 H-9 Z M3 3 H10 V10 H3 Z" />{" "}
      </>
    ),
  },
];

const PORTFOLIO_PLACEMENTS: Array<[number, number, number]> = [
  [103, 229, -13],
  [65, 326, 23],
  [625, 465, 25],
  [259, 349, 16],
  [553, 102, -11],
  [622, 300, -21],
  [57, 40, -21],
  [95, 425, 14],
  [362, 520, 9],
  [515, 209, -24],
  [501, 450, -18],
  [256, 197, -26],
  [306, 103, 11],
  [368, 260, 26],
  [440, 119, -26],
  [390, 420, 13],
  [233, 449, -1],
  [610, 25, 4],
  [691, 116, -22],
  [236, 33, 10],
  [146, 118, 0],
  [26, 509, 12],
  [508, 348, 4],
  [154, 516, -2],
];

function Doodle({
  at,
  rotate = 0,
  scale = 1,
  children,
  stroke,
  lineWidth = 4.4,
}: {
  at: [number, number];
  rotate?: number;
  scale?: number;
  children: React.ReactNode;
  stroke: string;
  lineWidth?: number;
}) {
  return (
    <g
      transform={`translate(${at[0]} ${at[1]}) rotate(${rotate}) scale(${scale})`}
      style={{
        stroke,
        fill: "none",
        strokeWidth: lineWidth,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        color: stroke,
      }}
    >
      {children}
    </g>
  );
}

export function PatternBg({
  id,
  variant = "gallery",
  color = "#FFFFFF",
  opacity = 0.14,
  scale,
  className,
  style,
}: PatternBgProps) {
  const tile = variant === "minimal" ? 300 : 380;

  // Shrink the whole pattern on phones: the fixed-size tiles are designed
  // for desktop widths, so on a narrow screen only a couple of oversized
  // doodles fit. Scaling down packs in more, smaller doodles.
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(max-width: 767px)");
    setMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const effectiveScale = scale ?? (mobile ? 0.62 : 1);

  return (
    <svg
      className={className}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        opacity,
        ...style,
      }}
    >
      <defs>
        <pattern
          id={id}
          width={variant === "portfolio" ? 720 : tile}
          height={variant === "portfolio" ? 560 : tile}
          patternUnits="userSpaceOnUse"
          patternTransform={
            effectiveScale === 1 ? undefined : `scale(${effectiveScale})`
          }
        >
          {variant === "portfolio" &&
            PORTFOLIO_PLACEMENTS.map(([x, y, rotation], index) => {
              const { art, scale: iconScale } =
                PORTFOLIO_DOODLES[index % PORTFOLIO_DOODLES.length]!;
              return (
                <Doodle
                  key={index}
                  at={[x, y]}
                  rotate={rotation}
                  scale={iconScale}
                  stroke={color}
                  lineWidth={4.4 / iconScale}
                >
                  {art}
                </Doodle>
              );
            })}
          {variant === "gallery" && (
            <>
              <Doodle at={[78, 78]} rotate={-10} stroke={color}>
                {DOODLE.palette}
              </Doodle>
              <Doodle at={[266, 96]} rotate={8} stroke={color}>
                {DOODLE.frame}
              </Doodle>
              <Doodle at={[154, 228]} rotate={-6} scale={0.85} stroke={color}>
                {DOODLE.star}
              </Doodle>
              <Doodle at={[322, 266]} rotate={14} scale={0.95} stroke={color}>
                {DOODLE.camera}
              </Doodle>
              <Doodle at={[66, 322]} rotate={4} scale={0.9} stroke={color}>
                {DOODLE.sparkle}
              </Doodle>
              <Doodle at={[314, 178]} rotate={20} scale={0.7} stroke={color}>
                {DOODLE.sparkle}
              </Doodle>
            </>
          )}
          {variant === "play" && (
            <>
              <Doodle at={[82, 82]} rotate={-10} stroke={color}>
                {DOODLE.controller}
              </Doodle>
              <Doodle at={[266, 100]} rotate={10} scale={0.9} stroke={color}>
                {DOODLE.play}
              </Doodle>
              <Doodle at={[152, 230]} rotate={-8} scale={0.85} stroke={color}>
                {DOODLE.star}
              </Doodle>
              <Doodle at={[322, 266]} rotate={14} stroke={color}>
                {DOODLE.sparkle}
              </Doodle>
              <Doodle at={[70, 322]} rotate={6} scale={0.8} stroke={color}>
                {DOODLE.sparkle}
              </Doodle>
              <Doodle at={[312, 178]} rotate={18} scale={0.62} stroke={color}>
                {DOODLE.play}
              </Doodle>
            </>
          )}
          {variant === "create" && (
            <>
              <Doodle at={[78, 78]} rotate={-14} stroke={color}>
                {DOODLE.pencil}
              </Doodle>
              <Doodle at={[264, 98]} rotate={8} scale={0.9} stroke={color}>
                {DOODLE.book}
              </Doodle>
              <Doodle at={[152, 230]} rotate={-6} scale={0.8} stroke={color}>
                {DOODLE.palette}
              </Doodle>
              <Doodle at={[324, 266]} rotate={16} stroke={color}>
                {DOODLE.sparkle}
              </Doodle>
              <Doodle at={[68, 322]} rotate={4} scale={0.8} stroke={color}>
                {DOODLE.star}
              </Doodle>
              <Doodle at={[314, 176]} rotate={20} scale={0.65} stroke={color}>
                {DOODLE.sparkle}
              </Doodle>
            </>
          )}
          {variant === "minimal" && (
            <>
              <Doodle at={[60, 60]} rotate={-12} scale={0.9} stroke={color}>
                {DOODLE.star}
              </Doodle>
              <Doodle at={[230, 110]} rotate={15} stroke={color}>
                {DOODLE.sparkle}
              </Doodle>
              <Doodle at={[120, 240]} stroke={color}>
                {DOODLE.dot}
              </Doodle>
              <Doodle at={[262, 262]} rotate={-8} scale={0.65} stroke={color}>
                {DOODLE.sparkle}
              </Doodle>
            </>
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export interface StripeBgProps {
  id: string;
  color?: string;
  opacity?: number;
  angle?: number;
  gap?: number;
  width?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function StripeBg({
  id,
  color = C.brown,
  opacity = 0.05,
  angle = -45,
  gap = 16,
  width = 3,
  className,
  style,
}: StripeBgProps) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        opacity,
        ...style,
      }}
    >
      <defs>
        <pattern
          id={id}
          width={gap}
          height={gap}
          patternUnits="userSpaceOnUse"
          patternTransform={`rotate(${angle})`}
        >
          <rect x="0" y="0" width={width} height={gap} fill={color} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
