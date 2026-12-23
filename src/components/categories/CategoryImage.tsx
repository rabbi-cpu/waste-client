"use client";

import { useState } from "react";
import { Recycle } from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryImageProps {
  src?: string | null;
  alt: string;
  /** Classes for the wrapper (size, rounding, etc.). */
  className?: string;
  /** Extra classes for the `<img>` (e.g. hover zoom). */
  imageClassName?: string;
  /** Icon size inside the fallback tile. */
  iconClassName?: string;
}

/**
 * Uniform image tile for waste categories. Falls back to a branded emerald
 * placeholder when the category has no image or the image fails to load.
 */
export function CategoryImage({
  src,
  alt,
  className,
  imageClassName,
  iconClassName = "size-14",
}: CategoryImageProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-green-950",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-grid-light opacity-60"
      />
      <Recycle
        className={cn(
          "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white/25",
          iconClassName,
        )}
        strokeWidth={1.5}
        aria-hidden="true"
      />
      {showImage ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={src ?? undefined}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={cn(
            "relative h-full w-full object-cover transition-transform duration-500",
            imageClassName,
          )}
        />
      ) : (
        <span role="img" aria-label={alt} className="sr-only" />
      )}
    </div>
  );
}
