"use client";

import * as React from "react";

/** Throwaway design review control. Keep out of production. */
export function PrototypeSwitcher({
  variants,
  current,
  onChange,
}: {
  variants: { key: string; name: string; description: string }[];
  current: string;
  onChange: (key: string) => void;
}) {
  const index = variants.findIndex((item) => item.key === current);
  const cycle = React.useCallback(
    (direction: number) => {
      onChange(
        variants[(index + direction + variants.length) % variants.length]!.key,
      );
    },
    [index, onChange, variants],
  );

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        target.closest(
          'input, textarea, select, [contenteditable], [role="slider"], [role="tablist"]',
        )
      )
        return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        cycle(event.key === "ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cycle]);

  if (process.env.NODE_ENV === "production") return null;
  const active = variants[index]!;
  return (
    <aside
      className="jg-prototype-switcher"
      aria-label="Design prototype variants"
    >
      <button
        type="button"
        aria-label="Previous design"
        onClick={() => cycle(-1)}
      >
        ←
      </button>
      <div>
        <span className="jg-prototype-tag">
          DESIGN EXPLORATION · {index + 1} / {variants.length}
        </span>
        <select
          aria-label="Design direction"
          value={current}
          onChange={(event) => onChange(event.target.value)}
        >
          {variants.map((item) => (
            <option key={item.key} value={item.key}>
              {item.key} · {item.name}
            </option>
          ))}
        </select>
        <span className="jg-prototype-description" aria-live="polite">
          {active.description}
        </span>
      </div>
      <button type="button" aria-label="Next design" onClick={() => cycle(1)}>
        →
      </button>
    </aside>
  );
}
