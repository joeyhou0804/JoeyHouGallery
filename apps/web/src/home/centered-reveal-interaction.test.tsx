// @vitest-environment jsdom
import * as React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCenteredReveal } from '@joey/ui';

let tops: number[];

function Collection() {
  const ref = useCenteredReveal();
  return (
    <div ref={ref}>
      {[0, 1, 2].map((index) => (
        <a key={index} href={`/${index}`} data-scroll-card data-index={index}>
          Collection {index}
          <div data-scroll-details>
            <div>
              <div>Preview {index}</div>
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}
function scroll() {
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
}
function touch(type: string, count: number) {
  const event = new Event(type);
  Object.defineProperty(event, 'touches', { value: Array(count).fill({}) });
  act(() => {
    window.dispatchEvent(event);
  });
}
function active() {
  return document.querySelector('[data-expanded="true"]')?.getAttribute('data-index');
}

beforeEach(() => {
  vi.useFakeTimers();
  tops = [90, 224, 358];
  vi.stubGlobal('innerHeight', 800);
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
    window.setTimeout(() => callback(0), 16),
  );
  vi.stubGlobal('cancelAnimationFrame', (id: number) => window.clearTimeout(id));
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    return {
      top: tops[Number(this.dataset.index)] ?? 0,
      height: this.hasAttribute('data-scroll-card') ? 110 : 0,
    } as DOMRect;
  });
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(200);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('mobile swipe scheduling', () => {
  it('keeps the layout steady throughout scrolling, then reveals the centered card', () => {
    render(<Collection />);
    advance(200);
    expect(active()).toBe('1');
    tops = [-174, -40, 94];
    for (let i = 0; i < 8; i++) {
      scroll();
      advance(50);
      expect(active()).toBe('1');
    }
    advance(200);
    expect(active()).toBe('2');
  });

  it('waits through finger holds and momentum after release', () => {
    render(<Collection />);
    advance(200);
    touch('touchstart', 1);
    tops = [-174, -40, 94];
    scroll();
    advance(500);
    expect(active()).toBe('1');
    touch('touchend', 0);
    for (let i = 0; i < 4; i++) {
      advance(50);
      scroll();
      expect(active()).toBe('1');
    }
    advance(200);
    expect(active()).toBe('2');
  });

  it('does not rewrite visibility attributes when the selection has not changed', () => {
    const { container } = render(<Collection />);
    advance(200);
    const details = container.querySelector('[data-scroll-details]')!;
    const write = vi.spyOn(details, 'setAttribute');
    scroll();
    advance(200);
    expect(write).not.toHaveBeenCalled();
  });
});
