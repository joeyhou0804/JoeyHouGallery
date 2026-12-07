import localFont from 'next/font/local';

/* Body font — Sofia Pro in 4 weights. Exposed as --jg-font-body on <html>
   (see layout.tsx, which wires the CSS vars consumed by @joey/ui). */
export const sofiaPro = localFont({
  src: [
    { path: '../public/fonts/Sofia Pro Regular Az.otf', weight: '400', style: 'normal' },
    { path: '../public/fonts/Sofia Pro Medium Az.otf', weight: '500', style: 'normal' },
    { path: '../public/fonts/Sofia Pro Bold Az.otf', weight: '700', style: 'normal' },
    { path: '../public/fonts/Sofia Pro Black Az.otf', weight: '900', style: 'normal' },
  ],
  display: 'swap',
  variable: '--jg-font-sofia',
});

/* Keep the original Mario font for legacy decorative components. */
export const marioLatin = localFont({
  src: '../public/MarioFontv3Remakefull.ttf',
  display: 'swap',
  variable: '--jg-font-mario',
});

// The Journal's Chinese typefaces, compressed to WOFF2 without removing glyphs.
// Load on demand so English-only pages do not download the CJK font files.
export const journalChineseDisplay = localFont({
  src: '../public/fonts/journal-zcool-kuaile.woff2',
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--jg-font-zh-display',
});

export const journalChineseBody = localFont({
  src: '../public/fonts/journal-noto-sans-sc.woff2',
  weight: '100 900',
  display: 'swap',
  preload: false,
  variable: '--jg-font-zh-body',
});

// Preloaded once by the persistent root layout, including direct category loads.
export const journalLatinDisplay = localFont({
  src: '../public/fonts/prototype-fredoka.ttf',
  variable: '--jg-font-journal-display',
  weight: '300 700',
  display: 'block',
  preload: true,
});
