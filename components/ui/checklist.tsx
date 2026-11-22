import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge, type BadgeProps } from "./badge";

export type ChecklistStepStatus = "done" | "current" | "pending" | "rejected";

type ChecklistTone = NonNullable<BadgeProps["tone"]>;

export const CHECKLIST_STATUS_META: Record<
  ChecklistStepStatus,
  { tone: ChecklistTone; label: string }
> = {
  done: { tone: "green", label: "انجام شده" },
  current: { tone: "blue", label: "در جریان" },
  pending: { tone: "gray", label: "در انتظار" },
  rejected: { tone: "red", label: "رد شده" },
};

export interface ChecklistStep {
  key: string;
  title: string;
  description?: string;
  /** Drives the check icon; defaults to `status === "done"`. */
  done?: boolean;
  status: ChecklistStepStatus;
  /** Override the default status badge label (e.g. "در انتظار آپلود فایل"). */
  statusLabel?: string;
  /** Override the default status badge tone. */
  statusTone?: ChecklistTone;
  /** Optional extra badge rendered next to the status (e.g. "مغایرت"). */
  badge?: string;
  /** Disables the row and its action (used for stepped checklists). */
  disabled?: boolean;
  /** Optional trailing action (link/button). */
  action?: React.ReactNode;
}

interface ChecklistProps {
  title: string;
  done: number;
  total: number;
  steps: readonly ChecklistStep[];
  /** Optional action rendered at the start of the header row (e.g. a cancel button). */
  headerAction?: React.ReactNode;
  className?: string;
}

/** Step checklist with a "X از Y انجام شده" header, shared across features. */
export function Checklist({
  title,
  done,
  total,
  steps,
  headerAction,
  className,
}: ChecklistProps) {
  return (
    <div className={cn("rounded-xl border border-gray-200", className)}>
      <div
        className={cn(
          "flex items-center gap-3 px-4 py-3",
          headerAction ? "justify-between" : "justify-end"
        )}
      >
        {headerAction}
        <h2 className="text-sm font-semibold text-gray-900">
          {title} ({done} از {total} انجام شده)
        </h2>
      </div>

      <div className="space-y-3 px-4 py-3">
        {steps.map((step) => {
          const meta = CHECKLIST_STATUS_META[step.status];
          const isDone = step.done ?? step.status === "done";
          return (
            <div
              key={step.key}
              aria-disabled={step.disabled || undefined}
              className={cn(
                "flex items-center justify-between gap-3 rounded-lg border px-3 py-3",
                step.status === "current"
                  ? "border-main-400 bg-main-50"
                  : "border-gray-100",
                step.disabled && "opacity-60"
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full",
                    isDone
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-400"
                  )}
                >
                  {isDone ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-gray-300" />
                  )}
                </span>
                <div className="flex flex-col items-start gap-0.5">
                  <p className="text-sm font-medium text-gray-900">
                    {step.title}
                  </p>
                  {step.description && (
                    <p className="text-xs text-gray-500">{step.description}</p>
                  )}
                </div>
                <Badge tone={step.statusTone ?? meta.tone}>
                  {step.statusLabel ?? meta.label}
                </Badge>
                {step.badge && <Badge tone="amber">{step.badge}</Badge>}
              </div>

              {step.action && (
                <div
                  className={cn(
                    "flex items-center gap-3",
                    step.disabled && "pointer-events-none"
                  )}
                >
                  {step.action}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
