/* Design tokens — Joey Hou Gallery "chunky sticker / Nintendo editorial".
   The palette is the gallery's own; the dark tone is dark BROWN (#432F2F),
   not the charcoal used by the journal. */

export const C = {
  red: "#E42926",
  yellow: "#FBCF08",
  blue: "#0B9BD7",
  green: "#45AF49",
  pageBlue: "#2B91E1",
  gold: "#DFBF23",
  brown: "#432F2F",
  paper: "#FFFFFF",
  offwhite: "#F7F4EE",
  gray: "#6B5B57",
  /* Sampled from the original site's background images */
  pink: "#FF8890", // subsection_background_1 (pink/salmon doodle field)
  pinkDeep: "#E86A79",
  mint: "#4DE4C4", // subsection_background_2 (mint doodle field)
  mintDeep: "#1FBE9B",
  sky: "#8CD8EE", // subsection_background_3 (light-blue doodle field)
  skyDeep: "#2B91E1",
  doodleBlue: "#22BAF8", // page_background icon ink
  purple: "#2F1860", // title_background (dark purple icon field)
  cream: "#FFF9E7", // homepage_background ray gaps
} as const;

/* Homepage collection colors, shared by page heroes and the lettering editor. */
export const EDITORIAL_PALETTES = {
  pink: { top: C.pink, bottom: C.pinkDeep, ink: "#A62336" },
  mint: { top: C.mint, bottom: C.mintDeep, ink: "#176E53" },
  blue: { top: C.doodleBlue, bottom: C.pageBlue, ink: "#185A91" },
} as const;

export const COLLECTION_PALETTES = {
  arts: EDITORIAL_PALETTES.pink,
  reports: EDITORIAL_PALETTES.pink,
  handbooks: EDITORIAL_PALETTES.mint,
  websites: EDITORIAL_PALETTES.mint,
  apps: EDITORIAL_PALETTES.blue,
  posters: EDITORIAL_PALETTES.blue,
  videos: EDITORIAL_PALETTES.blue,
} as const;

export const EDITORIAL_STRIPES =
  "repeating-linear-gradient(135deg, #FFFFFF 0px, #FFFFFF 10px, #E4F4FC 10px, #E4F4FC 20px)";

/** Fine white stripes tinted to the collection hero. */
export function collectionPalette(slug: string, palette?: keyof typeof EDITORIAL_PALETTES) {
  return palette ? EDITORIAL_PALETTES[palette] : COLLECTION_PALETTES[slug as keyof typeof COLLECTION_PALETTES] ?? EDITORIAL_PALETTES.blue;
}

export function collectionStripes(slug: string, selected?: keyof typeof EDITORIAL_PALETTES): string {
  const palette = collectionPalette(slug, selected);
  const tint =
    palette === EDITORIAL_PALETTES.blue
      ? "#E4F4FC"
      : lighten(palette.bottom, 0.87);
  return `repeating-linear-gradient(135deg, #FFFFFF 0px, #FFFFFF 10px, ${tint} 10px, ${tint} 20px)`;
}

/* Pastel band gradients, vertical (top color doubles as the divider fill so
   zigzag seams disappear). Sampled from subsection_background_{1,2,3}.png. */
export const PASTEL_BANDS = {
  pink: { top: "#FF8891", bottom: "#FF9A8C" },
  mint: { top: "#49E2C0", bottom: "#56E7CC" },
  sky: { top: "#84D2F1", bottom: "#A0E4E7" },
} as const;

export type PastelName = keyof typeof PASTEL_BANDS;

export type PaletteColor = keyof typeof C;

/* Font stacks — the apps define the actual fonts via CSS variables
   (--jg-font-display / --jg-font-body, see styles.css :root fallbacks). */
export const DISPLAY =
  "var(--jg-font-display), var(--jg-font-body), system-ui, sans-serif";
export const BODY = "var(--jg-font-body), system-ui, sans-serif";

export const CHAR_SHADOW = "drop-shadow(0 14px 24px rgba(43, 24, 24, 0.26))";

/* Tiny classnames joiner (no clsx dependency). */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/* Lighten a hex color toward white by `amount` (0..1), mirroring shade().
   Used for BlockWord faces: the reference uses a slightly LIGHTER face over
   a border that matches the section color exactly. */
export function lighten(hex: string, amount: number): string {
  if (!hex.startsWith("#")) return hex;
  let h = hex.slice(1);
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  if (h.length !== 6) return hex;
  const n = parseInt(h, 16);
  const lift = (c: number) => Math.min(255, Math.round(c + (255 - c) * amount));
  const r = lift((n >> 16) & 0xff);
  const g = lift((n >> 8) & 0xff);
  const b = lift(n & 0xff);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

/* Darken a #rgb/#rrggbb hex color by `amount` (0..1, fraction of each channel
   removed). Used to derive block-letter side/extrusion colors from a face
   color. Channels are clamped and emitted as 2-digit hex. Non-hex input
   (e.g. rgba()) is returned unchanged. */
export function shade(hex: string, amount: number): string {
  const n = hex.replace("#", "");
  if (!/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(n)) return hex;
  const num = parseInt(n.length === 3 ? n.replace(/(.)/g, "$1$1") : n, 16);
  const f = Math.min(1, Math.max(0, 1 - amount));
  const ch = (v: number) =>
    Math.min(255, Math.max(0, Math.round(v * f)))
      .toString(16)
      .padStart(2, "0");
  return `#${ch((num >> 16) & 0xff)}${ch((num >> 8) & 0xff)}${ch(num & 0xff)}`;
}
