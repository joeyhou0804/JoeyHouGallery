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
      cards[index]?.dispatchEvent(new Event("collectionreveal"));
    }

    function update() {
      frame = 0;
      if (!media.matches) return;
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
      if (!disposed && media.matches && !frame)
        frame = requestAnimationFrame(update);
    }

    function configure() {
      cancelAnimationFrame(frame);
      frame = 0;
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
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("scroll", schedule);
    root.addEventListener("focusin", schedule);
    root.addEventListener("focusout", schedule);
    media.addEventListener("change", configure);
    document.fonts.ready.then(schedule);
    configure();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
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
