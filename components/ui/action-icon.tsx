import * as React from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type ActionTone = "blue" | "red" | "amber" | "green" | "gray" | "indigo";

const TONE_CLASSES: Record<ActionTone, string> = {
  blue: "text-blue-600 hover:bg-blue-50 hover:text-blue-800",
  red: "text-red-600 hover:bg-red-50 hover:text-red-800",
  amber: "text-amber-600 hover:bg-amber-50 hover:text-amber-800",
  green: "text-green-600 hover:bg-green-50 hover:text-green-800",
  gray: "text-gray-500 hover:bg-gray-100 hover:text-gray-900",
  indigo: "text-indigo-600 hover:bg-indigo-50 hover:text-indigo-800",
};

interface ActionIconProps {
  icon: LucideIcon;
  /** Accessible label, also used as the native hover tooltip. */
  label: string;
  tone?: ActionTone;
  onClick?: () => void;
  /** Renders a Next.js link instead of a button when provided. */
  href?: string;
  disabled?: boolean;
  className?: string;
}

/** Icon-only row action shared by every data table's operations column. */
export function ActionIcon({
  icon: Icon,
  label,
  tone = "blue",
  onClick,
  href,
  disabled = false,
  className,
}: ActionIconProps) {
  const classes = cn(
    "inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors",
    TONE_CLASSES[tone],
    disabled && "pointer-events-none opacity-40",
    className
  );

  if (href && !disabled) {
    return (
      <Link href={href} className={classes} aria-label={label} title={label}>
        <Icon className="h-4 w-4" />
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={classes}
      aria-label={label}
      title={label}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}