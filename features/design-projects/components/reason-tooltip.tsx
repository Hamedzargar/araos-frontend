"use client";

// features/design-projects/components/reason-tooltip.tsx
import { useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";

/** Styled hover/focus tooltip for a substitution reason. */
export function ReasonTooltip({ reason }: { reason: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null
  );

  const show = () => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      top: rect.top - 8,
      left: rect.left + rect.width / 2,
    });
  };

  return (
    <span
      ref={ref}
      className="inline-flex cursor-help"
      onMouseEnter={show}
      onMouseLeave={() => setCoords(null)}
      onFocus={show}
      onBlur={() => setCoords(null)}
      tabIndex={0}
      aria-label={reason}
    >
      <AlertTriangle className="h-4 w-4 text-amber-600" />
      {coords && (
        <span
          role="tooltip"
          style={{ top: coords.top, left: coords.left }}
          className="pointer-events-none fixed z-50 w-max max-w-xs -translate-x-1/2 -translate-y-full rounded-lg bg-gray-900 px-3 py-2 text-[11px] font-medium leading-5 text-white shadow-lg"
        >
          {reason}
          <span className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
        </span>
      )}
    </span>
  );
}
