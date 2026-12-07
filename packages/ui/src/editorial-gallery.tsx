"use client";

import * as React from "react";
import { PlusSvg } from "./icons";
import { BtnArrow } from "./buttons";
import { ScrollStrip } from "./carousel";
import { LoadingImage } from "./loading-image";
import { DrawLoader } from "./loader";
import { SiteLightbox } from "./lightbox";

/** Open, tilted two-line headings follow the Journal's section hierarchy. */
export function EditorialHeading({
  title,
  date,
  children,
}: {
  title: string;
  date?: string;
  children?: React.ReactNode;
}) {
  let split = title.includes(" & ")
    ? title.replace(" & ", "\n& ")
    : title.replace(" — ", "\n").replace("与", "\n与");
  if (!split.includes("\n")) {
    const words = title.split(" ");
    if (words.length >= 2) {
      let position = 1;
      while (
        position < words.length - 1 &&
        words.slice(0, position).join(" ").length < title.length / 2 - 3
      )
        position++;
      split = `${words.slice(0, position).join(" ")}\n${words.slice(position).join(" ")}`;
    }
  }
  return (
    <header className="jg-editorial-heading">
      <h2 aria-label={title}>
        {split.split("\n").map((line, i) => (
          <span key={i}>{line}</span>
        ))}
      </h2>
      <div className="jg-editorial-context">
        {date && <span className="jg-editorial-date">{date}</span>}
        {children}
      </div>
    </header>
  );
}

export type EditorialImage = { src: string; alt: string; caption?: string };

export function EditorialGallery({
  images,
  label,
  mode = "prints",
  labels,
  format = "art",
}: {
  images: EditorialImage[];
  label: string;
  mode?: "prints" | "rail" | "stack";
  format?: "art" | "screen" | "document";
  labels: { open: string; page: string; browse: string; unavailable?: string };
}) {
  const [open, setOpen] = React.useState<number | null>(null);
  if (!images.length) return null;
  const prints = images.map((image, i) => (
    <button
      className="jg-editorial-print"
      key={`${image.src}-${i}`}
      type="button"
      onClick={() => setOpen(i)}
      aria-label={`${labels.open}: ${image.alt}`}
    >
      <LoadingImage
        src={image.src}
        alt={image.alt}
        icon={
          format === "screen"
            ? "browser"
            : format === "document"
              ? "poster"
              : "palette"
        }
        errorLabel={labels.unavailable}
        loading="lazy"
        draggable={false}
      />
      <span className="jg-editorial-caption">
        <span>
          {image.caption ||
            (mode === "rail"
              ? `${labels.page} ${String(i + 1).padStart(2, "0")}`
              : image.alt)}
        </span>
        <PlusSvg size={20} />
      </span>
    </button>
  ));
  return (
    <div
      className={`jg-editorial-gallery jg-editorial-gallery-${mode} jg-editorial-gallery-${format}`}
    >
      {mode === "rail" ? (
        <>
          <ScrollStrip trackColor="#FFFFFF" ariaLabel={label}>
            {prints}
          </ScrollStrip>
          <p className="jg-editorial-hint">
            {labels.browse.split(" · ").map((instruction, index) => (
              <React.Fragment key={index}>
                {index > 0 && (
                  <span className="jg-editorial-hint-separator"> · </span>
                )}
                <span className="jg-editorial-hint-line">{instruction}</span>
              </React.Fragment>
            ))}
          </p>
        </>
      ) : (
        <div className="jg-editorial-prints">{prints}</div>
      )}
      {open !== null && (
        <SiteLightbox
          images={images}
          index={open}
          onClose={() => setOpen(null)}
          onPrev={open > 0 ? () => setOpen(open - 1) : undefined}
          onNext={
            open < images.length - 1 ? () => setOpen(open + 1) : undefined
          }
          ariaLabel={label}
        />
      )}
    </div>
  );
}

/** White media surface shared by the video collection and embedded project films. */
export function EditorialVideoCard({
  videoId,
  title,
  year,
  description,
  body,
  links,
}: {
  videoId: string;
  title: string;
  year?: string;
  description?: string;
  body?: string;
  links?: Array<{ href: string; label: string }>;
}) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const [readyId, setReadyId] = React.useState<string | null>(null);
  const ready = readyId === videoId;
  return (
    <article className="jg-editorial-video">
      <div className="jg-editorial-video-frame" aria-busy={!ready}>
        {!ready && (
          <div className="jg-media-placeholder" aria-hidden="true">
            <DrawLoader icon="film" size={44} />
          </div>
        )}
        {mounted && (
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            title={title}
            onLoad={() => setReadyId(videoId)}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        )}
      </div>
      <div className="jg-editorial-video-copy">
        <h3>{title}</h3>
        {year && <span className="jg-editorial-date">{year}</span>}
        {description && <p>{description}</p>}
        {body?.split("\n").map((text, i) => (
          <p key={i}>{text}</p>
        ))}
        {links?.map((link) => (
          <a
            className="jg-gallery-action"
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noreferrer"
          >
            {link.label}
            <BtnArrow size={18} />
          </a>
        ))}
      </div>
    </article>
  );
}
