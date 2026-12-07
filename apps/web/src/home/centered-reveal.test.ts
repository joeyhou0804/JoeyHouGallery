import { describe, expect, it } from 'vitest';
import { centeredCardIndex } from '@joey/ui';

describe('centered collection reveal', () => {
  it('keeps the same card selected throughout opening and closing animations', () => {
    // The second capsule belongs at the center, even while the first is folding.
    for (const firstReveal of [0, 90, 180]) {
      for (const secondReveal of [0, 120, 240]) {
        expect(
          centeredCardIndex(
            [
              { top: 90, height: 110 + firstReveal, revealed: firstReveal, full: 180 },
              {
                top: 224 + firstReveal,
                height: 110 + secondReveal,
                revealed: secondReveal,
                full: 240,
              },
              { top: 358 + firstReveal + secondReveal, height: 110, revealed: 0, full: 200 },
            ],
            800,
          ),
        ).toBe(1);
      }
    }
  });

  it('folds every card outside the central viewport area', () => {
    expect(centeredCardIndex([{ top: 850, height: 110, revealed: 0, full: 200 }], 800)).toBe(-1);
    expect(centeredCardIndex([{ top: -400, height: 310, revealed: 200, full: 200 }], 800)).toBe(-1);
  });

  it('supports returning to earlier cards and an empty list', () => {
    expect(
      centeredCardIndex(
        [
          { top: 240, height: 110, revealed: 0, full: 200 },
          { top: 374, height: 350, revealed: 240, full: 240 },
        ],
        800,
      ),
    ).toBe(0);
    expect(centeredCardIndex([], 800)).toBe(-1);
  });
});
