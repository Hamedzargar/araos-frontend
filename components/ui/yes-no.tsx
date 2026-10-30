"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface YesNoChoiceProps {
  value: boolean;
  onChange: (value: boolean) => void;
  yesLabel?: string;
  noLabel?: string;
  disabled?: boolean;
  className?: string;
}

/** Inline بله/خیر radio pair used by the shop customization panels. */
export function YesNoChoice({
  value,
  onChange,
  yesLabel = "بله",
  noLabel = "خیر",
  disabled = false,
  className,
}: YesNoChoiceProps) {
  const name = React.useId();
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <label
        className={cn(
          "flex cursor-pointer items-center gap-1.5 text-sm text-gray-900",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <input
          type="radio"
          name={name}
          className="h-4 w-4 accent-main-600"
          checked={value}
          disabled={disabled}
          onChange={() => onChange(true)}
        />
        {yesLabel}
      </label>
      <label
        className={cn(
          "flex cursor-pointer items-center gap-1.5 text-sm text-gray-900",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <input
          type="radio"
          name={name}
          className="h-4 w-4 accent-main-600"
          checked={!value}
          disabled={disabled}
          onChange={() => onChange(false)}
        />
        {noLabel}
      </label>
    </div>
  );
}
