import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BlockWord } from '@joey/ui';

/** An SVG fill closes open contours implicitly; an SVG stroke does not.
 * Check the rendered paths, including the implicit closing edge of G/L/E/Y.
 */
describe('block-letter borders', () => {
  it.each([
    'L',
    'GALLERY',
    'APPS',
    'ARTS',
    'BOOKS',
    'POSTERS',
    'REPORTS',
    'VIDEOS',
    'SITES',
    'CREATE',
  ])('strokes every closing edge in %s', (word) => {
    const svg = renderToStaticMarkup(<BlockWord word={word} />);
    const strokedPaths = [...svg.matchAll(/<path\b[^>]*\bstroke="[^"]+"[^>]*>/g)];
    expect(strokedPaths.length).toBeGreaterThan(0);
    for (const [path] of strokedPaths) {
      const data = /\bd="([^"]+)"/.exec(path)![1]!;
      for (const contour of data.split(/(?=M)/).filter(Boolean)) {
        const coords = contour.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
        const explicitlyClosed = /z\s*$/i.test(contour);
        const returnsToStart = coords[0] === coords.at(-2) && coords[1] === coords.at(-1);
        expect(explicitlyClosed || returnsToStart, `Unstroked closing edge: ${contour}`).toBe(true);
      }
    }
  });
});
