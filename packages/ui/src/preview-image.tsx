import * as React from "react";
import { LoadingImage, type LoadingImageProps } from "./loading-image";

const PREVIEW_WIDTHS = [320, 640, 960, 1280];

/** Thumbnails for unsigned, versioned Cloudinary uploads; originals stay in the galleries. */
export function previewImageSources(src?: string) {
  const upload = src?.match(
    /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.*)$/,
  );
  if (!upload) return { src };
  const atWidth = (width: number) =>
    `${upload[1]}c_limit,w_${width},f_webp,q_auto/${upload[2]}`;
  return {
    src: atWidth(640),
    srcSet: PREVIEW_WIDTHS.map((width) => `${atWidth(width)} ${width}w`).join(
      ", ",
    ),
  };
}

export function PreviewImage({
  src,
  sizes = "(max-width: 760px) 40vw, 320px",
  ...props
}: Omit<LoadingImageProps, "srcSet">) {
  return (
    <LoadingImage
      {...props}
      {...previewImageSources(src)}
      sizes={sizes}
      loading="lazy"
      decoding="async"
    />
  );
}
