"use client";

import * as React from "react";
import { DrawLoader, type DrawLoaderIcon } from "./loader";

export type LoadingImageProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  icon?: DrawLoaderIcon;
  enabled?: boolean;
  deferUntilReveal?: boolean;
  errorLabel?: string;
  fit?: React.CSSProperties["objectFit"];
};

/** A reserved media frame: show feedback first, fetch on reveal, fade in decoded pixels. */
export function LoadingImage(props: LoadingImageProps) {
  return <ImageSurface key={props.src} {...props} />;
}

function ImageSurface({
  src,
  alt = "",
  icon = "frame",
  enabled = true,
  deferUntilReveal = false,
  errorLabel = "Image unavailable",
  fit = "contain",
  className,
  style,
  onLoad,
  onError,
  loading = "lazy",
  ...imageProps
}: LoadingImageProps) {
  const surface = React.useRef<HTMLDivElement>(null);
  const image = React.useRef<HTMLImageElement>(null);
  const alive = React.useRef(true);
  const [requested, setRequested] = React.useState(
    enabled && !deferUntilReveal,
  );
  const [state, setState] = React.useState<"loading" | "ready" | "error">(
    src ? "loading" : "error",
  );

  React.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  React.useEffect(() => {
    if (!enabled || requested) return;
    if (!deferUntilReveal) {
      setRequested(true);
      return;
    }
    const card = surface.current?.closest<HTMLElement>("[data-scroll-card]");
    const mobile = window.matchMedia("(max-width: 760px)");
    let frame = 0;
    const reveal = () => {
      if (mobile.matches && card && card.dataset.expanded !== "true") return;
      cancelAnimationFrame(frame);
      // Allow the expanded frame and loader to paint before starting the image request.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setRequested(true));
      });
    };
    card?.addEventListener("collectionreveal", reveal);
    mobile.addEventListener("change", reveal);
    reveal();
    return () => {
      cancelAnimationFrame(frame);
      card?.removeEventListener("collectionreveal", reveal);
      mobile.removeEventListener("change", reveal);
    };
  }, [enabled, requested, deferUntilReveal]);

  const finish = React.useCallback(async (element: HTMLImageElement) => {
    try {
      await element.decode?.();
    } catch {
      /* onError handles failed requests. */
    }
    if (alive.current && element.complete && element.naturalWidth > 0)
      setState("ready");
  }, []);

  React.useEffect(() => {
    if (image.current?.complete && image.current.naturalWidth > 0)
      void finish(image.current);
  }, [requested, finish]);

  return (
    <div
      ref={surface}
      className={`jg-loading-image ${className ?? ""}`}
      style={style}
      data-state={state}
      aria-busy={state === "loading"}
    >
      {state !== "ready" && (
        <div className="jg-media-placeholder" aria-hidden="true">
          <DrawLoader icon={icon} size={36} />
          {state === "error" && <span>{errorLabel}</span>}
        </div>
      )}
      {requested && src && (
        <img
          {...imageProps}
          ref={image}
          src={src}
          alt={alt}
          loading={deferUntilReveal ? "eager" : loading}
          decoding="async"
          onLoad={(event) => {
            void finish(event.currentTarget);
            onLoad?.(event);
          }}
          onError={(event) => {
            setState("error");
            onError?.(event);
          }}
          style={{
            width: "100%",
            height: "100%",
            objectFit: fit,
            display: "block",
            opacity: state === "ready" ? 1 : 0,
          }}
        />
      )}
      {state === "error" && (
        <span
          className="jg-sr-only"
          role="img"
          aria-label={`${errorLabel}: ${alt}`}
        />
      )}
      {deferUntilReveal && src && (
        <noscript>
          <img {...imageProps} src={src} alt={alt} loading="lazy" />
        </noscript>
      )}
    </div>
  );
}
