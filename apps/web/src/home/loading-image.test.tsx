// @vitest-environment jsdom
import * as React from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoadingImage } from '@joey/ui';

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
    window.setTimeout(() => callback(0), 16),
  );
  vi.stubGlobal('cancelAnimationFrame', (id: number) => window.clearTimeout(id));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('image loading surfaces', () => {
  it('paints the expanded placeholder before requesting a preview', () => {
    const { container } = render(
      <div data-scroll-card data-expanded="false">
        <LoadingImage deferUntilReveal src="/art.png" alt="Artwork" icon="palette" />
      </div>,
    );
    expect(container.querySelector('.jg-loading-image > img')).toBeNull();
    expect(container.querySelector('[data-state="loading"]')).not.toBeNull();
    const card = container.firstElementChild!;
    card.setAttribute('data-expanded', 'true');
    act(() => {
      card.dispatchEvent(new Event('collectionreveal'));
      vi.advanceTimersByTime(16);
    });
    expect(container.querySelector('.jg-loading-image > img')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(16);
    });
    expect(container.querySelector('.jg-loading-image > img')?.getAttribute('src')).toBe(
      '/art.png',
    );
  });

  it('removes the placeholder after the image is decoded', async () => {
    const { container } = render(<LoadingImage src="/art.png" alt="Artwork" />);
    const img = container.querySelector('img')!;
    Object.defineProperty(img, 'naturalWidth', { value: 640 });
    Object.defineProperty(img, 'complete', { value: true });
    img.decode = vi.fn().mockResolvedValue(undefined);
    await act(async () => {
      fireEvent.load(img);
    });
    expect(container.querySelector('[data-state="ready"]')).not.toBeNull();
    expect(container.querySelector('.jg-media-placeholder')).toBeNull();
  });

  it('replaces failed images with a non-loading fallback and resets for a new source', () => {
    const { container, rerender } = render(<LoadingImage src="/missing.png" alt="Artwork" />);
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('[data-state="error"][aria-busy="false"]')).not.toBeNull();
    expect(container.querySelector('[role="img"]')?.getAttribute('aria-label')).toContain(
      'Image unavailable',
    );
    rerender(<LoadingImage src="/other.png" alt="Other artwork" />);
    expect(container.querySelector('[data-state="loading"]')).not.toBeNull();
  });
});
