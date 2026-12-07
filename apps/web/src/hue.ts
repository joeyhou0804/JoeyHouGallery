import type { Hue } from '@joey/content';
import { C, PASTEL_BANDS, type PastelName } from '@joey/ui';
import type { ChunkyButtonVariant } from '@joey/ui';

/* Section hue → ChunkyButton variant. */
export const HUE_VARIANT: Record<Hue, ChunkyButtonVariant> = {
  red: 'primary',
  yellow: 'yellow',
  blue: 'blue',
  green: 'green',
};

/* Soft tint used behind card art / chips — derived from the pastel bands. */
export const HUE_TINT: Record<Hue, string> = {
  red: '#FFEBED',
  yellow: '#FEF6D8',
  blue: '#E3F3FA',
  green: '#DCF7EE',
};

/* Content bands cycle white → pastel pink → white → pastel mint → white →
   pastel sky, the three colored ones reproducing the original
   subsection_background_{1,2,3} images (vertical gradient + white doodles +
   white diagonal stripes). The band's `top` color is also the divider fill
   of the band above it, so zigzag seams disappear. */
export type BandSkin =
  | { kind: 'white' }
  | { kind: 'pastel'; name: PastelName }
  | { kind: 'image' };

const PASTEL_CYCLE: PastelName[] = ['pink', 'mint', 'sky'];

export function bandSkin(index: number, hasImage: boolean): BandSkin {
  if (hasImage) return { kind: 'image' };
  if (index % 2 === 0) return { kind: 'white' };
  return { kind: 'pastel', name: PASTEL_CYCLE[Math.floor(index / 2) % PASTEL_CYCLE.length]! };
}

/* Solid color representing a band's surface at its top edge (divider fill). */
export function bandTopColor(skin: BandSkin): string {
  if (skin.kind === 'pastel') return PASTEL_BANDS[skin.name].top;
  return C.paper;
}

export function bandBackground(skin: BandSkin): string {
  if (skin.kind === 'pastel') {
    const g = PASTEL_BANDS[skin.name];
    return `linear-gradient(180deg, ${g.top}, ${g.bottom})`;
  }
  return C.paper;
}

/* Echo-band ink per band: deep tone of the pastel, brown on white. */
export function bandEchoInk(skin: BandSkin): string {
  if (skin.kind === 'pastel') {
    return { pink: C.pinkDeep, mint: C.mintDeep, sky: C.skyDeep }[skin.name];
  }
  return C.brown;
}
