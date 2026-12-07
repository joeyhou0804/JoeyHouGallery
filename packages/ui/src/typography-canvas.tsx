"use client";

/* Interactive preview canvas for the block-letter separator words.

   The word renders exactly like on the site: BlockWord gets the REAL layout,
   so the svg's viewBox clips the word at clipLeft/clipRight and the clipped
   region always fills the frame's width (dragging a cut re-zooms the word,
   same as the site's 100vw separator). The frame's left/right edges ARE the
   page-edge cuts — the dashed cut lines sit exactly on them; their handles
   straddle the edge and overflow into the canvas wrapper's horizontal
   padding, which exists so they stay grabbable.

   Overlay positions are fractions of the svg's live viewBox (read via
   viewBox.baseVal after every layout change), so they track BlockWord's
   internal width math exactly — no replicated formulas. Drag scales are
   measured from the svg's own rect at drag start:
     letters:  pxPerFontUnit = (rect.width / viewBoxWidth) * S   (S = 0.1)
     cuts:     pxPerFraction = rect.width / (clipRight − clipLeft)
     boundary: pxPerFraction = rect.height                       (viewBox height is constant) */

import { useEffect, useRef, useState } from "react";
import { ArrowSvg, ChevronSvg } from "./icons";
import { BlockWord, type WordLayoutInput } from "./blockletters";
import { C, lighten } from "./tokens";
import { IconBtn } from "./admin";
import { MARIO_GLYPHS } from "./glyphs";

/* svg user units per 1000-em font unit (mirrors BlockWord's S). */
const S = 0.1;
/* Half the default border width, in svg units — letters' ink is padded by
   this so drag zones cover the painted silhouette. */
const HALF_BORDER = (85 / 2) * S;
const MIN_CLIP_GAP = 0.1;
const LETTER_MAX_X = 8000;
const LETTER_LEFT_BLEED = 200;

const LETTER_STEP = 10;
const LETTER_STEP_BIG = 50;
const CLIP_STEP = 0.005;
const CLIP_STEP_BIG = 0.02;
const FRAC_STEP = 0.01;
const FRAC_STEP_BIG = 0.05;

type Vb = { x: number; y: number; w: number; h: number };

type DragState = {
  kind: "letter" | "clipLeft" | "clipRight" | "boundary";
  index: number;
  pointerId: number;
  startClient: number;
  startValue: number;
  /* px per unit of the dragged value (font units for letters, 0..1 fractions for lines) */
  pxPerUnit: number;
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const round1 = (v: number) => Math.round(v * 10) / 10;
const round4 = (v: number) => Math.round(v * 10000) / 10000;

export function TypographyCanvas({
  word,
  layout,
  onChange,
  above = C.pageBlue,
  below = C.paper,
  face = lighten(C.pageBlue, 0.18),
  edge = C.pageBlue,
}: {
  word: string;
  above?: string;
  below?: string;
  face?: string;
  edge?: string;
  layout: Required<WordLayoutInput>;
  onChange: (layout: Required<WordLayoutInput>) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [vb, setVb] = useState<Vb | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [selected, setSelected] = useState(0);
  const [guides, setGuides] = useState(true);

  const letters = Array.from(word.toUpperCase());

  /* Read the rendered svg's viewBox after each layout change; all overlay
     positions are fractions of this box, so they always line up with the
     letters no matter how BlockWord computes widths internally. */
  useEffect(() => {
    const svg = wrapRef.current?.querySelector("svg[data-block-word]");
    if (!svg || !(svg instanceof SVGSVGElement)) return;
    const b = svg.viewBox.baseVal;
    setVb((prev) =>
      prev &&
      prev.x === b.x &&
      prev.y === b.y &&
      prev.w === b.width &&
      prev.h === b.height
        ? prev
        : { x: b.x, y: b.y, w: b.width, h: b.height },
    );
  }, [word, layout]);

  /* svg x (user units) → percent left within the word frame */
  const fx = (svgX: number) => ((svgX - (vb?.x ?? 0)) / (vb?.w ?? 1)) * 100;

  /* Paint order mirroring BlockWord's layer math, so a letter's drag zone
     is on top exactly when the letter itself paints on top. */
  const layers: number[] = [0];
  for (let i = 1; i < letters.length; i++) {
    layers.push(layers[i - 1]! + (layout.overRight[i - 1] === false ? 1 : -1));
  }
  const paintOrder = letters
    .map((_, i) => i)
    .sort((a, b) => layers[a]! - layers[b]!);

  /* The rendered svg's own border-box rect (the frame's borders/padding
     would skew the drag math). */
  const svgRect = () =>
    wrapRef.current
      ?.querySelector("svg[data-block-word]")
      ?.getBoundingClientRect() ?? null;

  const beginDrag = (
    e: React.PointerEvent<HTMLDivElement>,
    state: Omit<DragState, "pointerId" | "startClient">,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.focus();
    dragRef.current = {
      ...state,
      pointerId: e.pointerId,
      startClient: state.kind === "boundary" ? e.clientY : e.clientX,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(state.kind === "letter" ? `letter-${state.index}` : state.kind);
  };

  const onLetterDown = (e: React.PointerEvent<HTMLDivElement>, i: number) => {
    const rect = svgRect();
    if (!rect || !vb || rect.width <= 0) return;
    setSelected(i);
    beginDrag(e, {
      kind: "letter",
      index: i,
      startValue: layout.letterX[i] ?? 0,
      pxPerUnit: (rect.width / vb.w) * S,
    });
  };

  const onClipDown = (
    e: React.PointerEvent<HTMLDivElement>,
    kind: "clipLeft" | "clipRight",
  ) => {
    const rect = svgRect();
    const gap = layout.clipRight - layout.clipLeft;
    if (!rect || rect.width <= 0 || gap <= 0) return;
    /* A clip delta of 1.0 spans fullWidth font units, which render as
       rect.width / gap px while the window stays gap-wide. */
    beginDrag(e, {
      kind,
      index: 0,
      startValue: layout[kind],
      pxPerUnit: rect.width / gap,
    });
  };

  const onBoundaryDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = svgRect();
    if (!rect || rect.height <= 0) return;
    beginDrag(e, {
      kind: "boundary",
      index: 0,
      startValue: layout.boundaryFrac,
      pxPerUnit: rect.height,
    });
  };

  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const client = d.kind === "boundary" ? e.clientY : e.clientX;
    const delta = (client - d.startClient) / d.pxPerUnit;
    if (d.kind === "letter") {
      const g = MARIO_GLYPHS[letters[d.index]!];
      const min = g ? -g.xMin - LETTER_LEFT_BLEED : -LETTER_LEFT_BLEED;
      const letterX = [...layout.letterX];
      letterX[d.index] = round1(clamp(d.startValue + delta, min, LETTER_MAX_X));
      onChange({ ...layout, letterX });
    } else if (d.kind === "clipLeft") {
      onChange({
        ...layout,
        clipLeft: round4(
          clamp(d.startValue + delta, 0, layout.clipRight - MIN_CLIP_GAP),
        ),
      });
    } else if (d.kind === "clipRight") {
      onChange({
        ...layout,
        clipRight: round4(
          clamp(d.startValue + delta, layout.clipLeft + MIN_CLIP_GAP, 1),
        ),
      });
    } else {
      onChange({
        ...layout,
        boundaryFrac: round4(clamp(d.startValue + delta, 0.1, 0.9)),
      });
    }
  };

  const onDragEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragging(null);
  };

  const nudgeLetter = (e: React.KeyboardEvent<HTMLDivElement>, i: number) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    e.stopPropagation();
    const step =
      (e.shiftKey ? LETTER_STEP_BIG : LETTER_STEP) *
      (e.key === "ArrowLeft" ? -1 : 1);
    const g = MARIO_GLYPHS[letters[i]!];
    const min = g ? -g.xMin - LETTER_LEFT_BLEED : -LETTER_LEFT_BLEED;
    const letterX = [...layout.letterX];
    letterX[i] = round1(clamp((letterX[i] ?? 0) + step, min, LETTER_MAX_X));
    onChange({ ...layout, letterX });
  };

  const nudgeClip = (
    e: React.KeyboardEvent<HTMLDivElement>,
    kind: "clipLeft" | "clipRight",
  ) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    e.stopPropagation();
    const step =
      (e.shiftKey ? CLIP_STEP_BIG : CLIP_STEP) *
      (e.key === "ArrowLeft" ? -1 : 1);
    if (kind === "clipLeft") {
      onChange({
        ...layout,
        clipLeft: round4(
          clamp(layout.clipLeft + step, 0, layout.clipRight - MIN_CLIP_GAP),
        ),
      });
    } else {
      onChange({
        ...layout,
        clipRight: round4(
          clamp(layout.clipRight + step, layout.clipLeft + MIN_CLIP_GAP, 1),
        ),
      });
    }
  };

  const nudgeBoundary = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    e.stopPropagation();
    const step =
      (e.shiftKey ? FRAC_STEP_BIG : FRAC_STEP) * (e.key === "ArrowUp" ? -1 : 1);
    onChange({
      ...layout,
      boundaryFrac: round4(clamp(layout.boundaryFrac + step, 0.1, 0.9)),
    });
  };

  const flipJunction = (i: number) => {
    const overRight = [...layout.overRight];
    overRight[i] = layout.overRight[i] === false;
    onChange({ ...layout, overRight });
  };

  /* Interleaved two-color dash strips: white dashes read on the blue hero
     area, blue dashes read on the white area below the boundary. */
  const dashStrip = (color: string, offset: number): React.CSSProperties => ({
    position: "absolute",
    left: 0,
    right: 0,
    top: "50%",
    height: 3,
    marginTop: -1.5,
    backgroundImage: `repeating-linear-gradient(90deg, ${color} 0 12px, transparent 12px 24px)`,
    backgroundPosition: `${offset}px 0`,
    pointerEvents: "none",
  });

  const boundaryPct = layout.boundaryFrac * 100;

  return (
    /* Horizontal padding lives OUTSIDE the word frame so the cut-line
       handles (which sit exactly on the frame's left/right edges) keep a
       grabbable outside half. */
    <div ref={wrapRef} style={{ padding: "0 24px" }}>
      <div
        className="jg-type-controls"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 8,
          marginBottom: 18,
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, marginRight: 4 }}>
          Select a letter
        </span>
        {letters.map((letter, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Select letter ${index + 1}: ${letter}`}
            aria-pressed={selected === index}
            onClick={() => {
              setSelected(index);
              setGuides(true);
            }}
            style={{
              minWidth: 34,
              height: 36,
              border: `2px solid ${C.brown}`,
              borderRadius: 9,
              background: selected === index ? C.pageBlue : C.paper,
              color: selected === index ? C.paper : C.brown,
              cursor: "pointer",
              fontWeight: 800,
            }}
          >
            {letter}
            <small style={{ marginLeft: 3, fontSize: 8 }}>{index + 1}</small>
          </button>
        ))}
        <label
          style={{
            display: "flex",
            gap: 8,
            alignItems: "center",
            fontSize: 12,
            marginLeft: "auto",
          }}
        >
          <input
            type="checkbox"
            checked={guides}
            onChange={(event) => setGuides(event.target.checked)}
          />{" "}
          Show guides
        </label>
      </div>
      {/* The word window: its left/right edges are the page-edge cuts. */}
      <div
        style={{
          position: "relative",
          borderTop: `2.5px solid ${C.brown}`,
          borderBottom: `2.5px solid ${C.brown}`,
          userSelect: "none",
          WebkitUserSelect: "none",
        }}
      >
        {/* Split background: hero blue above the section boundary, page white
           below it — exactly how the word merges across the transition. */}
        <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: `${boundaryPct}%`,
              background: above,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${boundaryPct}%`,
              bottom: 0,
              background: below,
            }}
          />
        </div>

        <div style={{ position: "relative", zIndex: 1 }}>
          <BlockWord
            word={word}
            color={face}
            borderColor={edge}
            layout={layout}
            ariaLabel={`${word} separator preview`}
          />
        </div>

        {vb && guides && (
          <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
            {/* Letter drag zones (invisible, one per letter, clamped to the
               visible window — a letter the page edges fully clip away has
               no grabbable surface, same as on the site) */}
            {paintOrder.map((i) => {
              const g = MARIO_GLYPHS[letters[i]!];
              if (!g) return null;
              const x = layout.letterX[i] ?? 0;
              const left = fx(S * (x + g.xMin) - HALF_BORDER);
              const right = fx(S * (x + g.xMax) + HALF_BORDER);
              const zLeft = Math.max(0, left);
              const zRight = Math.min(100, right);
              if (zRight - zLeft <= 0.5) return null;
              return (
                <div
                  key={i}
                  className="typo-drag"
                  role="slider"
                  tabIndex={0}
                  aria-label={`Letter ${i + 1} ${letters[i]} horizontal position`}
                  aria-orientation="horizontal"
                  aria-valuemin={Math.round(-g.xMin - LETTER_LEFT_BLEED)}
                  aria-valuemax={LETTER_MAX_X}
                  aria-valuenow={Math.round(x)}
                  title={`Drag to move ${letters[i]} — ←/→ nudge (Shift = bigger steps)`}
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: `${zLeft}%`,
                    width: `${zRight - zLeft}%`,
                    cursor: dragging === `letter-${i}` ? "grabbing" : "grab",
                    outline:
                      selected === i ? `2px dashed ${C.brown}` : undefined,
                    outlineOffset: -2,
                    background:
                      selected === i ? "rgba(255,255,255,.07)" : undefined,
                    touchAction: "none",
                  }}
                  onFocus={() => setSelected(i)}
                  onPointerDown={(e) => onLetterDown(e, i)}
                  onPointerMove={onDragMove}
                  onPointerUp={onDragEnd}
                  onPointerCancel={onDragEnd}
                  onKeyDown={(e) => nudgeLetter(e, i)}
                />
              );
            })}

            {/* Vertical page-edge cut lines — the frame's left/right edges
               themselves. Hit strips straddle the edge (half outside, in the
               wrapper's padding); nothing clips them (overflow visible). */}
            {(["clipLeft", "clipRight"] as const).map((kind) => {
              const pct = layout[kind];
              const label =
                kind === "clipLeft"
                  ? "Left page-edge cut"
                  : "Right page-edge cut";
              return (
                <div
                  key={kind}
                  className="typo-drag"
                  role="slider"
                  tabIndex={0}
                  aria-label={label}
                  aria-orientation="horizontal"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(pct * 1000) / 10}
                  aria-valuetext={`${(pct * 100).toFixed(1)}% of word width`}
                  title={`${label} — drag sideways to re-frame the word, ←/→ nudge`}
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    ...(kind === "clipLeft" ? { left: -14 } : { right: -14 }),
                    width: 28,
                    cursor: "ew-resize",
                    touchAction: "none",
                    zIndex: 3,
                  }}
                  onPointerDown={(e) => onClipDown(e, kind)}
                  onPointerMove={onDragMove}
                  onPointerUp={onDragEnd}
                  onPointerCancel={onDragEnd}
                  onKeyDown={(e) => nudgeClip(e, kind)}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      left: "50%",
                      marginLeft: -1.5,
                      borderLeft: `3px dashed ${C.brown}`,
                      pointerEvents: "none",
                    }}
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      top: 8,
                      left: "50%",
                      transform: "translateX(-50%)",
                      display: "flex",
                      alignItems: "center",
                      background: "#FFFFFF",
                      border: `2.5px solid ${C.brown}`,
                      borderRadius: 999,
                      padding: "3px 5px",
                      boxShadow: `0 3px 0 ${C.brown}`,
                      pointerEvents: "none",
                    }}
                  >
                    <ChevronSvg dir="left" size={10} strokeWidth={3.4} />
                    <ChevronSvg dir="right" size={10} strokeWidth={3.4} />
                  </div>
                </div>
              );
            })}

            {/* Horizontal section-boundary line */}
            <div
              className="typo-drag"
              role="slider"
              tabIndex={0}
              aria-label="Section boundary height"
              aria-orientation="vertical"
              aria-valuemin={10}
              aria-valuemax={90}
              aria-valuenow={Math.round(layout.boundaryFrac * 100)}
              aria-valuetext={`${Math.round(layout.boundaryFrac * 100)}% of word height above the boundary`}
              title="Section boundary — drag up/down, ↑/↓ nudge"
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: `${boundaryPct}%`,
                height: 28,
                marginTop: -14,
                cursor: "ns-resize",
                touchAction: "none",
                zIndex: 3,
              }}
              onPointerDown={onBoundaryDown}
              onPointerMove={onDragMove}
              onPointerUp={onDragEnd}
              onPointerCancel={onDragEnd}
              onKeyDown={nudgeBoundary}
            >
              <div aria-hidden="true" style={dashStrip("#FFFFFF", 0)} />
              <div aria-hidden="true" style={dashStrip(C.blue, 12)} />
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  background: "#FFFFFF",
                  border: `2.5px solid ${C.blue}`,
                  borderRadius: 999,
                  padding: "4px 3px",
                  boxShadow: `0 3px 0 ${C.brown}`,
                  pointerEvents: "none",
                }}
              >
                <ChevronSvg
                  dir="up"
                  size={10}
                  strokeWidth={3.4}
                  color={C.blue}
                />
                <ChevronSvg
                  dir="down"
                  size={10}
                  strokeWidth={3.4}
                  color={C.blue}
                />
              </div>
            </div>

            {/* Per-junction overlap toggles (hidden while the junction itself
               is clipped away by the page edges) */}
            {letters.slice(0, -1).map((_, i) => {
              const gA = MARIO_GLYPHS[letters[i]!];
              const gB = MARIO_GLYPHS[letters[i + 1]!];
              if (!gA || !gB) return null;
              const xSvg =
                (S * ((layout.letterX[i] ?? 0) + gA.xMax) +
                  S * ((layout.letterX[i + 1] ?? 0) + gB.xMin)) /
                2;
              const left = fx(xSvg);
              if (left < 0 || left > 100) return null;
              const over = layout.overRight[i] !== false;
              const a = letters[i]!;
              const b = letters[i + 1]!;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: `${left}%`,
                    top: `${boundaryPct}%`,
                    transform: "translate(-50%, -50%)",
                    zIndex: 4,
                  }}
                >
                  <IconBtn
                    size={30}
                    label={
                      over
                        ? `${a} paints over ${b} — activate to flip`
                        : `${b} paints over ${a} — activate to flip`
                    }
                    title={
                      over
                        ? `${a} over ${b} — click to flip`
                        : `${b} over ${a} — click to flip`
                    }
                    onClick={() => flipJunction(i)}
                  >
                    <ArrowSvg
                      size={14}
                      strokeWidth={3.2}
                      style={over ? undefined : { transform: "rotate(180deg)" }}
                    />
                  </IconBtn>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          marginTop: 18,
          fontSize: 12,
        }}
      >
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          Letter {selected + 1} ({letters[selected]}) position
          <input
            type="number"
            aria-label="Selected letter position"
            step={10}
            min={
              -(MARIO_GLYPHS[letters[selected]!]?.xMin ?? 0) - LETTER_LEFT_BLEED
            }
            max={LETTER_MAX_X}
            value={layout.letterX[selected] ?? 0}
            onChange={(event) => {
              if (event.target.value === "") return;
              const next = Number(event.target.value);
              if (!Number.isFinite(next)) return;
              const letterX = [...layout.letterX];
              letterX[selected] = round1(
                clamp(
                  next,
                  -(MARIO_GLYPHS[letters[selected]!]?.xMin ?? 0) -
                    LETTER_LEFT_BLEED,
                  LETTER_MAX_X,
                ),
              );
              onChange({ ...layout, letterX });
            }}
            style={{
              width: 90,
              padding: "7px 8px",
              border: `2px solid ${C.brown}`,
              borderRadius: 8,
              font: "inherit",
            }}
          />
        </label>
        <span style={{ color: C.gray }}>
          Drag or use arrow keys · Shift for larger steps · hide guides for a
          clean preview
        </span>
      </div>
    </div>
  );
}
