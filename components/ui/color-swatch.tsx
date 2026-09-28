"use client";

import { cn } from "@/lib/utils";

/** Color names that represent a multi-color option rather than a single hex. */
const MULTICOLOR_NAMES = new Set(["چندرنگ", "چند رنگ"]);

/** True when a color's name represents a multi-color option (e.g. "چندرنگ"). */
export function isMulticolorName(name?: string | null): boolean {
  if (!name) return false;
  return MULTICOLOR_NAMES.has(name.replace(/\s+/g, " ").trim());
}

interface ColorSwatchProps {
  hex?: string | null;
  name?: string | null;
  className?: string;
}

export function ColorSwatch({ hex, name, className }: ColorSwatchProps) {
  const classes = cn(
    "inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-gray-200",
    className
  );

  if (isMulticolorName(name)) {
    return (
      <span
        aria-hidden
        className={classes}
        style={{
          background:
            "conic-gradient(#ef4444 0 25%, #22c55e 0 50%, #3b82f6 0 75%, #eab308 0 100%)",
        }}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={classes}
      style={{ backgroundColor: hex ?? undefined }}
    />
  );
}
