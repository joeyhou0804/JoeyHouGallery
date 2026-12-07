"use client";

/* BlockWord — a word composed from the extracted Mario-font glyph outlines
   in glyphs.ts, styled after the giant MARIO letters on nintendo.com's
   character pages: every letter is a flat sticker — bright face with a
   THICK darker border — letters are tilted slightly and OVERLAP one
   another (later letters paint on top), so the word reads as one
   continuous color band with no gaps: a solid divider between sections.

   No webfont, no runtime measurement: the viewBox is computed at render
   time from the static advance table, so the word always fits one line
   with no layout shift.

   Letters render immediately (no entrance animation). */

import * as React from "react";
import { C, shade } from "./tokens";
import { MARIO_GLYPHS } from "./glyphs";

/* Glyphs are authored at 1000 units/em with baseline y=0 and ink extending
   into negative y above it; S maps that to SVG user units (1000u = 100). */
const S = 0.1;
const BASELINE = 100;
/* Fixed vertical box: tallest letter ink rises 765u (805 for digits) above
   the baseline, Q's tail descends 135u; plus half the default border and a
   little room for the rotations' extra reach. */
const BOX_TOP = 86;
const BOX_BOTTOM = 24;
/* Space and other unknown characters reserve this much advance. */
const UNKNOWN_ADVANCE = 500;
/* The reference look: letters lean a couple of degrees either way,
   alternating. Kept small so adjacent letters never open background
   wedges between each other. */

const r2 = (v: number) => Math.round(v * 100) / 100;

/* --- shape-aware letter packing -------------------------------------------
   Advance widths and even ink bounding boxes leave background channels
   between letters whose ink is not full-height (e.g. the open space beside
   a T's stem) — the section boundary shows through them as a horizontal
   line. Instead we rasterize each letter's ink spans per horizontal slice
   (the font is all straight lines, so slices are exact) and pack every
   letter as far left as possible while its spans still interlock with the
   union of the previous letters at EVERY height. Result: the word is one
   contiguous silhouette at every y — no wedges, no horizontal lines. */

const Y_STEP = 15;
const Y_TOP = -810;
const Y_BOTTOM = 135;
const SLICES = Math.floor((Y_BOTTOM - Y_TOP) / Y_STEP) + 1;

const polyCache = new Map<string, number[][][]>();

function polygonsOf(ch: string): number[][][] {
  const cached = polyCache.get(ch);
  if (cached) return cached;
  const d = MARIO_GLYPHS[ch]?.d ?? "";
  const polys = d
    .split(/(?=M)/)
    .filter(Boolean)
    .map((sub) => {
      const nums = sub.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
      const pts: number[][] = [];
      for (let i = 0; i + 1 < nums.length; i += 2)
        pts.push([nums[i]!, nums[i + 1]!]);
      return pts;
    });
  polyCache.set(ch, polys);
  return polys;
}

const spanCache = new Map<string, [number, number][]>(); // [lo, hi] per slice, NaN when no ink

function spansOf(ch: string, angleDeg: number): [number, number][] {
  const key = `${ch}|${angleDeg}`;
  const cached = spanCache.get(key);
  if (cached) return cached;
  const glyph = MARIO_GLYPHS[ch]!;
  const pivotX = (glyph.xMin + glyph.xMax) / 2;
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const spans: [number, number][] = [];
  for (let s = 0; s < SLICES; s++) {
    const y = Y_TOP + s * Y_STEP;
    let lo = Infinity;
    let hi = -Infinity;
    for (const pts of polygonsOf(ch)) {
      for (let i = 0; i < pts.length; i++) {
        const p1 = pts[i]!;
        const p2 = pts[(i + 1) % pts.length]!;
        let x1 = p1[0]!;
        let y1 = p1[1]!;
        let x2 = p2[0]!;
        let y2 = p2[1]!;
        if (angleDeg !== 0) {
          const rx1 = pivotX + (x1 - pivotX) * cos - y1 * sin;
          const ry1 = (x1 - pivotX) * sin + y1 * cos;
          const rx2 = pivotX + (x2 - pivotX) * cos - y2 * sin;
          const ry2 = (x2 - pivotX) * sin + y2 * cos;
          x1 = rx1;
          y1 = ry1;
          x2 = rx2;
          y2 = ry2;
        }
        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
          const x = x1 + ((y - y1) * (x2 - x1)) / (y2 - y1);
          if (x < lo) lo = x;
          if (x > hi) hi = x;
        }
      }
    }
    spans.push(lo === Infinity ? [NaN, NaN] : [lo, hi]);
  }
  spanCache.set(key, spans);
  return spans;
}

/* Word layout shared by BlockWord and blockWordMetrics: consecutive letters
   overlap by exactly HALF the border width at the face level. That makes
   each letter's border-colored silhouette cover exactly up to the next
   letter's face and no further — so every letter's full outline survives
   as one continuous border band at every junction, in normal paint order.
   The union is additionally kept contiguous across a narrow band around
   the section boundary (glyph y ≈ -15), so the boundary line is covered. */
const BIND_LO = -30;
const BIND_HI = 0;
/* Silhouette padding = border width: faces may be this far apart and the
   border band still reads as one continuous line. */
const BORDER_PAD = 85;

function computeLayout(word: string, overlap: number, letterSpacing: number) {
  const R: number[] = new Array(SLICES).fill(-Infinity); // union right edge per slice
  let rightEdge = 0;
  const letters = Array.from(word.toUpperCase()).map((ch, i) => {
    const glyph = MARIO_GLYPHS[ch];
    if (!glyph)
      return {
        glyph: undefined,
        x: 0,
        advance: UNKNOWN_ADVANCE,
        xMin: 0,
        xMax: UNKNOWN_ADVANCE,
        ch,
        i,
      };
    let x: number;
    if (i === 0) {
      x = -glyph.xMin;
    } else {
      const normalX = rightEdge - overlap - glyph.xMin + letterSpacing;
      const spans = spansOf(ch, 0);
      let shift = Infinity;
      for (let s = 0; s < SLICES; s++) {
        const y = Y_TOP + s * Y_STEP;
        if (y < BIND_LO || y > BIND_HI) continue;
        const [lo] = spans[s]!;
        const r = R[s]!;
        if (Number.isNaN(lo) || r === -Infinity) continue;
        shift = Math.min(shift, r + BORDER_PAD - lo);
      }
      x = shift === Infinity ? normalX : Math.min(normalX, shift);
    }
    const spans = spansOf(ch, 0);
    for (let s = 0; s < SLICES; s++) {
      const [lo, hi] = spans[s]!;
      if (Number.isNaN(lo)) continue;
      if (x + hi > R[s]!) R[s] = x + hi;
    }
    rightEdge = Math.max(rightEdge, x + glyph.xMax);
    return {
      glyph,
      x,
      advance: glyph.advance,
      xMin: glyph.xMin,
      xMax: glyph.xMax,
      ch,
      i,
    };
  });

  /* Normalize the total width toward TARGET_TOTAL: interlock packing
     compresses short words (fewer letters) into enormous glyphs, so pairs
     are spread back out — each pair may separate only by the slack it has
     at the boundary band, never enough to reopen a gap there. */
  const TARGET_TOTAL = 3700;
  let deficit = TARGET_TOTAL - rightEdge;
  for (let i = 0; i < letters.length - 1 && deficit > 0; i++) {
    const a = letters[i]!;
    const b = letters[i + 1]!;
    if (!a.glyph || !b.glyph) continue;
    // union right edge of letters 0..i at the boundary band
    let slack = Infinity;
    const spansB = spansOf(b.ch, 0);
    for (let s = 0; s < SLICES; s++) {
      const y = Y_TOP + s * Y_STEP;
      if (y < BIND_LO || y > BIND_HI) continue;
      let r = -Infinity;
      for (let j = 0; j <= i; j++) {
        const lj = letters[j]!;
        if (!lj.glyph) continue;
        const [, hi] = spansOf(lj.ch, 0)[s]!;
        if (!Number.isNaN(hi)) r = Math.max(r, lj.x + hi);
      }
      const [lo] = spansB[s]!;
      if (Number.isNaN(lo) || r === -Infinity) continue;
      // b can move right until its left edge reaches r + BORDER_PAD
      slack = Math.min(slack, r + BORDER_PAD - (b.x + lo));
    }
    if (slack === Infinity) continue;
    const add = Math.min(Math.max(0, slack), deficit);
    if (add > 0) {
      for (let j = i + 1; j < letters.length; j++) letters[j]!.x += add;
      rightEdge += add;
      deficit -= add;
    }
  }

  /* Extra breathing room before the last letter — nudges it toward the
     screen edge so it covers the boundary there without overlapping its
     neighbor deeply. */
  const END_GAP = 300;
  if (letters.length > 1 && letters[letters.length - 1]!.glyph) {
    letters[letters.length - 1]!.x += END_GAP;
    rightEdge += END_GAP;
  }

  return { letters, totalAdvance: rightEdge };
}

const DEFAULT_BORDER_WIDTH = 85;
/* Face-level overlap per letter transition, in 1000-em font units — exactly
   half the border width, so the border band between any two faces is one
   continuous border-width strip and no outline is ever buried. */
const DEFAULT_OVERLAP = DEFAULT_BORDER_WIDTH / 2;

/* Full layout spec for a word as a section separator. All user-adjustable
   through the admin typography editor; everything not set falls back to the
   computed defaults. */
export interface WordLayoutInput {
  /* Absolute x positions per letter, in 1000-em font units */
  letterX?: number[];
  /* Fraction of the word's height above the section boundary (the
     hero/white transition line) — 0.65 default */
  boundaryFrac?: number;
  /* Fractions of the word's full width where the page edges cut through
     the word — 0.0536/0.9464 default (the old ±6% bleed) */
  clipLeft?: number;
  clipRight?: number;
  /* Per junction i (between letter i and i+1): true = letter i paints OVER
     its right neighbor; false = the neighbor is on top. Default all true. */
  overRight?: boolean[];
}

/* The computed default layout for a word (used as the admin editor's reset
   state and when no customization exists). */
export function computeDefaultLayout(word: string): Required<WordLayoutInput> {
  const { letters } = computeLayout(word, DEFAULT_OVERLAP, 0);
  return {
    letterX: letters.map((l) => l.x),
    // CREATE has a continuous band across its upper strokes; its T stem
    // leaves a gap at the usual lower boundary. Keep the join inside ink.
    boundaryFrac: word.toUpperCase() === "CREATE" ? 0.34 : 0.65,
    clipLeft: 6 / 112,
    clipRight: 106 / 112,
    overRight: letters.map(() => true),
  };
}

/** Keep saved letter placement intact; reject only arrays for a different word. */
export function normalizeWordLayout(
  word: string,
  layout?: WordLayoutInput,
): Required<WordLayoutInput> {
  const defaults = computeDefaultLayout(word);
  if (!layout) return defaults;
  const length = Array.from(word.toUpperCase()).length;
  return {
    letterX:
      layout.letterX?.length === length
        ? [...layout.letterX]
        : defaults.letterX,
    overRight:
      layout.overRight?.length === length
        ? [...layout.overRight]
        : defaults.overRight,
    boundaryFrac: layout.boundaryFrac ?? defaults.boundaryFrac,
    clipLeft: layout.clipLeft ?? defaults.clipLeft,
    clipRight: layout.clipRight ?? defaults.clipRight,
  };
}

/* Exact word metrics for positioning the word as a section separator.
   aspect = clipped svg height/width; riseVw = how far the word's top rises
   above the section boundary, in vw — marginTop: -riseVw vw. */
export function blockWordMetrics(word: string, layout?: WordLayoutInput) {
  const wl = { ...computeDefaultLayout(word), ...layout };
  const { letters } = computeLayout(word, DEFAULT_OVERLAP, 0);
  const letterX = wl.letterX ?? letters.map((l) => l.x);
  const rightEdge = Math.max(
    ...letters.map((l, i) => (letterX[i] ?? l.x) + l.xMax),
  );
  const fullWidth = S * (rightEdge + DEFAULT_BORDER_WIDTH + 8);
  const clipW = (wl.clipRight - wl.clipLeft) * fullWidth;
  const heightUnits = BOX_TOP + BOX_BOTTOM;
  const aspect = heightUnits / Math.max(clipW, 1);
  const inkTop = Math.min(...letters.flatMap((l) =>
    polygonsOf(l.ch).flatMap((polygon) => polygon.map((point) => point[1]!)),
  ));
  // Blank SVG headroom grows with short words. Expose it so page heroes
  // can space from the visible outlines without changing letter geometry.
  const topInset = Math.max(0, BOX_TOP + S * (inkTop - DEFAULT_BORDER_WIDTH / 2));
  return {
    aspect,
    topInsetVw: Number.isFinite(topInset) ? topInset / Math.max(clipW, 1) * 100 : 0,
    riseVw: wl.boundaryFrac * aspect * 100,
  };
}

/* --- counter-filling -------------------------------------------------------
   In the reference, letter counters (the holes in A, B, O, R…) are filled
   with the slightly darker border color rather than left see-through.
   opentype.js path data stores counters as extra subpaths with the opposite
   winding to the outer contour, so we split subpaths, classify by signed
   area, and build a solid "silhouette" (outer contours only) that can be
   drawn in the border color underneath the face. The font is all straight
   lines, so a polygonal approximation of the area is exact enough. */

function subpathsOf(d: string): string[] {
  // SVG fills close implicitly, but strokes need an explicit closing edge.
  return d
    .split(/(?=M)/)
    .filter(Boolean)
    .map((part) => (/z\s*$/i.test(part) ? part : `${part}Z`));
}

function signedArea(subpath: string): number {
  const nums = subpath.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  let area = 0;
  for (let i = 0; i + 3 < nums.length; i += 2) {
    area += nums[i]! * nums[i + 3]! - nums[i + 2]! * nums[i + 1]!;
  }
  const n = nums.length;
  if (n >= 4) area += nums[n - 2]! * nums[1]! - nums[0]! * nums[n - 1]!;
  return area / 2;
}

const silhouetteCache = new Map<string, string>();

function silhouetteOf(d: string): string {
  const cached = silhouetteCache.get(d);
  if (cached !== undefined) return cached;
  const subs = subpathsOf(d);
  let silhouette = subs.join("");
  if (subs.length > 1) {
    const areas = subs.map(signedArea);
    const outerIdx = areas.reduce(
      (best, a, i) => (Math.abs(a) > Math.abs(areas[best]!) ? i : best),
      0,
    );
    const outerSign = Math.sign(areas[outerIdx]!);
    silhouette = subs
      .filter((_, i) => Math.sign(areas[i]!) === outerSign)
      .join("");
  }
  silhouetteCache.set(d, silhouette);
  return silhouette;
}

export interface BlockWordProps {
  /* The word to set, e.g. 'GALLERY' — unknown chars (space etc.) are
     skipped but reserve advance. Case-insensitive. */
  word: string;
  /* Letter face color (default gallery red) */
  color?: string;
  /* Border + counter-fill color — a SLIGHTLY darker shade of the face
     (default: shade(color, 0.18), low contrast like the reference) */
  borderColor?: string;
  /* Border thickness in 1000-em font units (default 85 ≈ 8.5% of em) */
  borderWidth?: number;
  /* Full layout override (letter positions, boundary height, page-edge
     clips, per-junction z-order). Defaults are computed per word. */
  layout?: WordLayoutInput;
  align?: "left" | "center";
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function BlockWord({
  word,
  color = C.red,
  borderColor,
  borderWidth = DEFAULT_BORDER_WIDTH,
  layout,
  align = "left",
  ariaLabel,
  className,
  style,
}: BlockWordProps) {
  const border = borderColor ?? shade(color, 0.18);

  const { letters } = computeLayout(word, DEFAULT_OVERLAP, 0);
  const wl = { ...computeDefaultLayout(word), ...layout };
  const letterX = wl.letterX ?? letters.map((l) => l.x);
  const rightEdge = Math.max(
    ...letters.map((l, i) => (letterX[i] ?? l.x) + l.xMax),
  );

  const halfStroke = borderWidth / 2;
  const fullWidth = Math.max(r2(S * (rightEdge + borderWidth + 8)), 1);
  const viewBoxX = r2(-S * (halfStroke + 4));
  const clipW = (wl.clipRight - wl.clipLeft) * fullWidth;
  const viewBox = `${r2(viewBoxX + wl.clipLeft * fullWidth)} ${BASELINE - BOX_TOP} ${r2(clipW)} ${BOX_TOP + BOX_BOTTOM}`;

  /* Paint order from per-junction z flags: letter i+1 gets a layer one above
     or below letter i depending on overRight[i]; ascending layers paint
     first. Faces never cover a neighbor's border band (half-width overlap),
     so every letter's outline survives at any order. */
  const layers: number[] = [0];
  for (let i = 1; i < letters.length; i++) {
    layers.push(layers[i - 1]! + (wl.overRight[i - 1] === false ? 1 : -1));
  }
  const order = letters
    .map((_, i) => i)
    .sort((a, b) => layers[a]! - layers[b]!);

  return (
    <svg
      role="img"
      data-block-word=""
      aria-label={ariaLabel ?? word}
      viewBox={viewBox}
      preserveAspectRatio={
        align === "center" ? "xMidYMid meet" : "xMinYMid meet"
      }
      className={className}
      style={{ display: "block", width: "100%", height: "auto", ...style }}
    >
      {order.map((i) => {
        const l = letters[i]!;
        if (!l.glyph) return null;
        const x = letterX[i] ?? l.x;
        return (
          <g key={i}>
            {/* Solid silhouette in the border color: supplies the thick
               border with clean polygon corners (bevel joins — no
               rounded caps, no miter spikes) and fills the counters. */}
            <path
              d={silhouetteOf(l.glyph.d)}
              fill={border}
              stroke={border}
              strokeWidth={borderWidth}
              strokeLinejoin="bevel"
              transform={`translate(${r2(S * x)} ${BASELINE}) scale(${S})`}
            />
            {/* Face on top; its counters stay hollow, so the silhouette's
               border color shows through them. */}
            <path
              d={l.glyph.d}
              fill={color}
              transform={`translate(${r2(S * x)} ${BASELINE}) scale(${S})`}
            />
          </g>
        );
      })}
    </svg>
  );
}
