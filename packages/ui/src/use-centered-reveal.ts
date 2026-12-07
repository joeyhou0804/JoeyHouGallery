"use client";

import { useEffect, useRef } from "react";

type CardMeasurement = {
  top: number;
  height: number;
  revealed: number;
  full: number;
};

/** Measure each candidate as if it alone were open, so animation cannot change the winner. */
export function centeredCardIndex(
  cards: CardMeasurement[],
  viewportHeight: number,
) {
  let revealedAbove = 0;
  let nearest = -1;
  let distance = Infinity;
  cards.forEach(({ top, height, revealed, full }, index) => {
    const center = top - revealedAbove + (height - revealed + full) / 2;
    const delta = Math.abs(center - viewportHeight / 2);
    if (
      center > viewportHeight * 0.16 &&
      center < viewportHeight * 0.84 &&
      delta < distance
    ) {
      nearest = index;
      distance = delta;
    }
    revealedAbove += revealed;
  });
  return nearest;
}

/** Progressive mobile reveal for a list of links; navigation always remains native. */
export function useCenteredReveal(mediaQuery = "(max-width: 760px)") {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const media = window.matchMedia(mediaQuery);
    let frame = 0;
    let disposed = false;
    let current = -2;
    let touching = false;
    let scrollTimer: number | undefined;
    const cards = Array.from(
      root.querySelectorAll<HTMLElement>("[data-scroll-card]"),
    );
    const details = cards.map(
      (card) => card.querySelector<HTMLElement>("[data-scroll-details]")!,
    );
    const contents = details.map(
      (detail) => detail.firstElementChild as HTMLElement,
    );

    function expand(index: number) {
      if (index === current) return;
      current = index;
      cards.forEach((card, i) => {
        card.dataset.expanded = String(i === index);
        details[i]!.setAttribute("aria-hidden", String(i !== index));
      });
    }

    function update() {
      frame = 0;
      if (!media.matches || touching || scrollTimer !== undefined) return;
      const focused = cards.findIndex((card) => card.matches(":focus-visible"));
      if (focused !== -1) {
        expand(focused);
        return;
      }
      const viewport = window.visualViewport;
      const offset = viewport?.offsetTop ?? 0;
      expand(
        centeredCardIndex(
          cards.map((card, i) => {
            const rect = card.getBoundingClientRect();
            return {
              top: rect.top - offset,
              height: rect.height,
              revealed: details[i]!.getBoundingClientRect().height,
              full: contents[i]!.scrollHeight,
            };
          }),
          viewport?.height ?? window.innerHeight,
        ),
      );
    }

    function schedule() {
      if (
        !disposed &&
        media.matches &&
        !touching &&
        scrollTimer === undefined &&
        !frame
      ) {
        frame = requestAnimationFrame(update);
      }
    }

    function cancelPending() {
      cancelAnimationFrame(frame);
      frame = 0;
      window.clearTimeout(scrollTimer);
      scrollTimer = undefined;
    }

    // Keep card heights steady during both the drag and native momentum scrolling.
    // Revealing artwork or changing layout mid-gesture can stall mobile rendering.
    function afterScroll() {
      cancelPending();
      if (!media.matches || touching) return;
      scrollTimer = window.setTimeout(() => {
        scrollTimer = undefined;
        schedule();
      }, 140);
    }

    function onTouchStart() {
      if (!media.matches) return;
      touching = true;
      cancelPending();
    }

    function onTouchEnd(event: TouchEvent) {
      touching = event.touches.length > 0;
      if (!touching) afterScroll();
    }

    function configure() {
      cancelPending();
      touching = false;
      current = -2;
      root!.toggleAttribute("data-scroll-reveal", media.matches);
      if (media.matches) schedule();
      else
        cards.forEach((card, i) => {
          delete card.dataset.expanded;
          details[i]!.removeAttribute("aria-hidden");
        });
    }

    const observer = new ResizeObserver(schedule);
    // Observe the natural composition, not the wrapper whose height is animated.
    contents.forEach((content) =>
      observer.observe(content.firstElementChild ?? content),
    );
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("scroll", afterScroll, { passive: true });
    window.addEventListener("resize", afterScroll);
    window.visualViewport?.addEventListener("resize", afterScroll);
    window.visualViewport?.addEventListener("scroll", afterScroll);
    root.addEventListener("focusin", schedule);
    root.addEventListener("focusout", schedule);
    media.addEventListener("change", configure);
    document.fonts.ready.then(schedule);
    configure();
    return () => {
      disposed = true;
      cancelPending();
      observer.disconnect();
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("scroll", afterScroll);
      window.removeEventListener("resize", afterScroll);
      window.visualViewport?.removeEventListener("resize", afterScroll);
      window.visualViewport?.removeEventListener("scroll", afterScroll);
      root.removeEventListener("focusin", schedule);
      root.removeEventListener("focusout", schedule);
      media.removeEventListener("change", configure);
      root.removeAttribute("data-scroll-reveal");
      cards.forEach((card, i) => {
        delete card.dataset.expanded;
        details[i]!.removeAttribute("aria-hidden");
      });
    };
  }, [mediaQuery]);

  return ref;
}
