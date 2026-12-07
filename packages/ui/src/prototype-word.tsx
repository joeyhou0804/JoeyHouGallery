import * as React from "react";

/** Throwaway oversized divider: a predictable height and readable letter spacing. */
export function PrototypeWord({
  word,
  face,
  edge,
  outline = false,
}: {
  word: string;
  face: string;
  edge: string;
  outline?: boolean;
}) {
  return (
    <svg viewBox="0 0 1440 240" aria-hidden="true" focusable="false">
      <text
        x="720"
        y="205"
        textAnchor="middle"
        textLength="1390"
        lengthAdjust="spacingAndGlyphs"
        style={{
          fontFamily: outline
            ? "var(--gp-display)"
            : "var(--jg-font-mario), sans-serif",
          fontSize: 230,
          fontWeight: outline ? 700 : 400,
          fill: outline ? "transparent" : face,
          stroke: edge,
          strokeWidth: outline ? 3 : 12,
          strokeLinejoin: "round",
          paintOrder: "stroke fill",
        }}
      >
        {word}
      </text>
    </svg>
  );
}
