"use client";

import { useState } from "react";
import { cn, hostname } from "@/lib/utils";

/** Site icon with a letter tile fallback when the icon fails to load. */
export function Favicon({
  src,
  url,
  size = 16,
  className,
}: {
  src: string | null;
  url: string;
  size?: number | undefined;
  className?: string | undefined;
}) {
  const [failed, setFailed] = useState(false);
  const letter = hostname(url)[0]?.toUpperCase() ?? "·";
  if (!src || failed) {
    return (
      <span
        className={cn(
          "bg-raised text-fg-3 inline-flex shrink-0 items-center justify-center rounded-[4px] font-mono",
          className,
        )}
        style={{ width: size, height: size, fontSize: Math.round(size * 0.6) }}
        aria-hidden="true"
      >
        {letter}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn("shrink-0 rounded-[4px] object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}
