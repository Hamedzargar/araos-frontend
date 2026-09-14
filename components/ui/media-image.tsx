"use client";

import Image from "next/image";
import { resolveMediaUrl } from "@/features/media/services/media.service";

interface MediaImageProps {
  src?: string | null;
  alt?: string;
  fill?: boolean;
  sizes?: string;
  className?: string;
}

export function MediaImage({ src, alt = "", fill, sizes, className }: MediaImageProps) {
  if (!src) return null;
  return (
    <Image
      src={resolveMediaUrl(src)}
      alt={alt}
      fill={fill}
      sizes={sizes}
      className={className}
      unoptimized
    />
  );
}