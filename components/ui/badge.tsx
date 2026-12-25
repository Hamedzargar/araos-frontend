import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeTone =
  | "amber"
  | "green"
  | "red"
  | "gray"
  | "blue"
  | "orange"
  | "indigo"
  | "teal"
  | "purple"
  | "sky";

const BADGE_TONE_CLASSES: Record<BadgeTone, string> = {
  amber: "bg-amber-100 text-amber-700",
  green: "bg-green-100 text-green-700",
  red: "bg-red-100 text-red-700",
  gray: "bg-gray-100 text-gray-600",
  blue: "bg-blue-100 text-blue-700",
  orange: "bg-orange-100 text-orange-700",
  indigo: "bg-indigo-100 text-indigo-700",
  // sady: toneهای جدید برای هماهنگی بج وضعیت با کارت‌ها
  teal: "bg-teal-100 text-teal-700",
  purple: "bg-purple-100 text-purple-700",
  sky: "bg-sky-100 text-sky-700",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ className, tone = "gray", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        BADGE_TONE_CLASSES[tone],
        className
      )}
      {...props}
    />
  );
}