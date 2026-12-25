import * as React from "react";
import { cn } from "@/lib/utils";

type StatTone =
  | "default"
  | "green"
  | "amber"
  | "red"
  | "blue"
  | "purple"
  | "teal"
  | "gray"
  | "sky"
  | "orange";

const TONE_CLASSES: Record<StatTone, string> = {
  default: "border-gray-200 bg-white",
  green: "border-green-200 bg-green-50",
  amber: "border-amber-200 bg-amber-50",
  red: "border-red-200 bg-red-50",
  blue: "border-blue-200 bg-blue-50",
  // sady: tone بنفش برای کارت‌های وضعیت خاص (مثل عدم حضور کارشناس)
  purple: "border-purple-200 bg-purple-50",
  // sady: tone فیروزه‌ای و طوسی برای کارت‌های وضعیت درخواست‌ها
  teal: "border-teal-200 bg-teal-50",
  gray: "border-gray-300 bg-gray-100",
  // sady: آبی روشن و نارنجی برای کارت‌های تخصیص تأمین‌کننده و ردشده
  sky: "border-sky-200 bg-sky-50",
  orange: "border-orange-200 bg-orange-50",
};

interface StatCardProps {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: string;
  tone?: StatTone;
  className?: string;
  /** Makes the card a clickable filter button. */
  onClick?: () => void;
  /** Highlights the card when it is the active filter. */
  active?: boolean;
}

/** Compact metric card used across dashboards and cartables. */
export function StatCard({
  label,
  value,
  hint,
  tone = "default",
  className,
  onClick,
  active = false,
}: StatCardProps) {
  const classes = cn(
    "flex-1 rounded-xl border px-4 py-3",
    TONE_CLASSES[tone],
    active && "ring-2 ring-main-500",
    onClick && "cursor-pointer text-right transition-colors hover:border-gray-300",
    className
  );

  const content = (
    <>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-gray-900">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-gray-400">{hint}</p>}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {content}
      </button>
    );
  }

  return <div className={classes}>{content}</div>;
}
