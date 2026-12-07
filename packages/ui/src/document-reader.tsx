"use client";

import * as React from "react";
import { ArrowSvg, PlusSvg } from "./icons";
import { LoadingImage } from "./loading-image";
import { SiteLightbox } from "./lightbox";
import type { EditorialImage } from "./editorial-gallery";

/** Gallery-style desktop previews become a draggable paper pile on mobile. */
export function DocumentReader({
  images,
  label,
  locale = "en",
}: {
  images: EditorialImage[];
  label: string;
  locale?: "en" | "zh";
}) {
  const [page, setPage] = React.useState(0);
  const [wide, setWide] = React.useState(false);
  const [dragX, setDragX] = React.useState(0);
  const [leaving, setLeaving] = React.useState(0);
  const [open, setOpen] = React.useState(false);
  const [returning, setReturning] = React.useState<{
    index: number;
    phase: "drag" | "entering" | "leaving";
  } | null>(null);
  const frame = React.useRef<number>();
  const stage = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{
    id: number;
    x: number;
    y: number;
    horizontal: boolean;
  } | null>(null);
  const suppressClick = React.useRef(0);
  const moving = React.useRef(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>();
  const reduced = React.useRef(false);
  const id = React.useId();
  const current = Math.min(page, Math.max(0, images.length - 1));
  const copy = (en: string, zh: string) => (locale === "zh" ? zh : en);
  React.useEffect(() => {
    const media = window.matchMedia("(min-width: 900px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setWide(media.matches);
      reduced.current = motion.matches;
    };
    update();
    media.addEventListener("change", update);
    motion.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      motion.removeEventListener("change", update);
      clearTimeout(timer.current);
      if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    };
  }, []);
  const cancelDrag = () => {
    setDragX(0);
    if (!returning) return;
    moving.current = true;
    setReturning({ ...returning, phase: "leaving" });
    timer.current = setTimeout(() => {
      setReturning(null);
      moving.current = false;
    }, 240);
  };
  const go = (next: number) => {
    const target = Math.max(0, Math.min(images.length - 1, next));
    if (moving.current) return;
    if (target === current) {
      cancelDrag();
      return;
    }
    if (wide || reduced.current || open) {
      setPage(target);
      setDragX(0);
      setReturning(null);
      return;
    }
    moving.current = true;
    if (stage.current?.contains(document.activeElement))
      stage.current.focus({ preventScroll: true });
    const finish = () => {
      setPage(target);
      setDragX(0);
      setLeaving(0);
      setReturning(null);
      moving.current = false;
    };
    if (target > current) {
      setReturning(null);
      setLeaving(-1);
      timer.current = setTimeout(finish, 240);
    } else {
      // Earlier pages were removed to the left. Return them above the current
      // page, without replacing the unread pages underneath during the gesture.
      setReturning({ index: target, phase: "drag" });
      frame.current = requestAnimationFrame(() => {
        frame.current = requestAnimationFrame(() => {
          setReturning({ index: target, phase: "entering" });
          setDragX(0);
          timer.current = setTimeout(finish, 240);
        });
      });
    }
  };
  const endDrag = () => {
    const pointer = drag.current;
    drag.current = null;
    if (pointer && stage.current?.hasPointerCapture(pointer.id))
      stage.current.releasePointerCapture(pointer.id);
  };
  // A finite pile only contains the current page and the next unread pages.
  // Never fill a thinning pile with previously viewed pages.
  if (!images.length) return null;
  return (
    <section
      className="jg-document-reader"
      aria-label={`${label} — ${copy("page gallery", "页面画廊")}`}
    >
      <div
        id={id}
        ref={stage}
        className={`jg-paper-stage${dragX && !leaving ? " is-dragging" : ""}${leaving ? " is-turning" : ""}${returning ? " is-returning" : ""}`}
        tabIndex={0}
        role="group"
        aria-label={copy(
          "Pages. Swipe or use left and right arrow keys.",
          "页面。左右滑动或使用方向键翻页。",
        )}
        style={
          {
            "--drag-x": `${dragX}px`,
            "--exit-direction": leaving,
            "--return-tilt": `${-20 + Math.min(1, Math.max(0, dragX) / 220) * 16}deg`,
          } as React.CSSProperties
        }
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            go(current + (event.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onPointerDown={(event) => {
          if (
            !event.isPrimary ||
            event.button !== 0 ||
            moving.current ||
            images.length < 2
          )
            return;
          drag.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            horizontal: false,
          };
        }}
        onPointerMove={(event) => {
          const pointer = drag.current;
          if (!pointer || pointer.id !== event.pointerId) return;
          const dx = event.clientX - pointer.x,
            dy = event.clientY - pointer.y;
          if (
            !pointer.horizontal &&
            Math.abs(dy) > 12 &&
            Math.abs(dy) > Math.abs(dx)
          ) {
            endDrag();
            cancelDrag();
            return;
          }
          if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.3) {
            pointer.horizontal = true;
            if (!event.currentTarget.hasPointerCapture(event.pointerId))
              event.currentTarget.setPointerCapture(event.pointerId);
            const boundary =
              (current === 0 && dx > 0) ||
              (current === images.length - 1 && dx < 0);
            setDragX(Math.max(-220, Math.min(220, dx * (boundary ? 0.25 : 1))));
            if (!wide && !reduced.current && dx > 0 && current > 0)
              setReturning({ index: current - 1, phase: "drag" });
            else setReturning(null);
          }
        }}
        onPointerUp={(event) => {
          const pointer = drag.current;
          if (!pointer || pointer.id !== event.pointerId) return;
          const dx = event.clientX - pointer.x,
            dy = event.clientY - pointer.y;
          if (pointer.horizontal) suppressClick.current = Date.now() + 500;
          endDrag();
          if (
            pointer.horizontal &&
            Math.abs(dx) > 60 &&
            Math.abs(dx) > Math.abs(dy) * 1.5
          )
            go(current + (dx < 0 ? 1 : -1));
          else cancelDrag();
        }}
        onPointerCancel={() => {
          endDrag();
          cancelDrag();
        }}
        onLostPointerCapture={(event) => {
          if (
            event.target === stage.current &&
            drag.current?.id === event.pointerId
          ) {
            endDrag();
            cancelDrag();
          }
        }}
        onPointerLeave={() => {
          if (drag.current && !drag.current.horizontal) endDrag();
        }}
        onClickCapture={(event) => {
          if (moving.current || Date.now() < suppressClick.current) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
      >
        {images.map((image, index) => {
          const offset = index - current;
          const depth = offset >= 0 && offset <= 2 ? offset : 3;
          const returnPhase =
            returning?.index === index ? returning.phase : undefined;
          const visible = wide
            ? Math.abs(offset) <= 2
            : depth < 3 || !!returnPhase;
          const interactive = wide ? visible : index === current;
          return (
            <button
              key={`${image.src}-${index}`}
              type="button"
              className="jg-paper-card"
              data-offset={Math.max(-3, Math.min(3, offset))}
              data-depth={depth}
              data-returning={returnPhase}
              data-active={index === current}
              aria-hidden={!interactive}
              tabIndex={interactive ? 0 : -1}
              aria-label={`${index === current ? copy("Enlarge page", "放大第") : copy("Go to page", "前往第")} ${index + 1}${locale === "zh" ? "页" : ""}`}
              onClick={() => {
                if (index === current) setOpen(true);
                else go(index);
              }}
            >
              <LoadingImage
                icon="book"
                enabled={visible}
                errorLabel={copy("Image unavailable", "图片暂时无法加载")}
                src={image.src}
                alt={image.alt}
                loading={visible ? "eager" : "lazy"}
                draggable={false}
              />
              <span className="jg-paper-enlarge" aria-hidden="true">
                <PlusSvg size={17} />
              </span>
            </button>
          );
        })}
      </div>
      <div className="jg-paper-controls">
        <button
          type="button"
          className="jg-paper-arrow"
          aria-label={copy("Previous page", "上一页")}
          aria-controls={id}
          disabled={current === 0}
          onClick={() => go(current - 1)}
        >
          <span className="jg-paper-back">
            <ArrowSvg size={22} strokeWidth={3} />
          </span>
        </button>
        <div className="jg-paper-position" role="status" aria-live="polite">
          <strong>{String(current + 1).padStart(2, "0")}</strong>
          <span>/ {String(images.length).padStart(2, "0")}</span>
        </div>
        <button
          type="button"
          className="jg-paper-arrow"
          aria-label={copy("Next page", "下一页")}
          aria-controls={id}
          disabled={current === images.length - 1}
          onClick={() => go(current + 1)}
        >
          <ArrowSvg size={22} strokeWidth={3} />
        </button>
      </div>
      {images.length > 1 && (
        <nav
          className="jg-paper-dots"
          aria-label={copy("Choose a page", "选择页码")}
        >
          {images.map((_, index) => (
            <button
              type="button"
              key={index}
              aria-label={`${copy("Page", "第")} ${index + 1}${locale === "zh" ? "页" : ""}`}
              aria-current={current === index ? "page" : undefined}
              onClick={() => go(index)}
            >
              <span />
            </button>
          ))}
        </nav>
      )}
      <p className="jg-paper-hint">
        <span className="jg-paper-mobile-hint">
          {copy("Swipe the pile · Tap to enlarge", "左右滑动 · 轻点放大")}
        </span>
        <span className="jg-paper-desktop-hint">
          {copy("Choose a page · Click to enlarge", "选择页面 · 点击放大")}
        </span>
      </p>
      {open && (
        <SiteLightbox
          images={images}
          index={current}
          onClose={() => setOpen(false)}
          onPrev={current > 0 ? () => go(current - 1) : undefined}
          onNext={
            current < images.length - 1 ? () => go(current + 1) : undefined
          }
          ariaLabel={label}
        />
      )}
    </section>
  );
}
