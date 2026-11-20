"use client";

import { Minus, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  syncApproval,
  type ApprovalField,
  type ApprovalState,
} from "@/lib/approval-quantities";

interface ApprovalQuantitiesProps {
  /** Total quantity the three fields must add up to. */
  total: number;
  value: ApprovalState;
  onChange: (value: ApprovalState) => void;
  disabled?: boolean;
  className?: string;
}

const stepperButtonClass =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40";

/**
 * Synced accepted / missing / damaged steppers. Editing accepted adjusts missing;
 * editing missing or damaged adjusts accepted, keeping the sum equal to `total`.
 */
export function ApprovalQuantities({
  total,
  value,
  onChange,
  disabled = false,
  className,
}: ApprovalQuantitiesProps) {
  const update = (field: ApprovalField, rawValue: string) =>
    onChange(syncApproval(value, total, field, rawValue));

  const fields: Array<{ key: ApprovalField; label: string }> = [
    { key: "accepted", label: "تاییدشده" },
    { key: "missing", label: "کسری" },
    { key: "damaged", label: "آسیب‌دیده" },
  ];

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {fields.map(({ key, label }) => {
        const numericValue = Number(value[key]) || 0;
        return (
          <div
            key={key}
            className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2"
          >
            <span className="text-xs font-medium text-gray-700">{label}</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={disabled || numericValue <= 0}
                onClick={() =>
                  update(key, String(Math.max(0, numericValue - 1)))
                }
                className={stepperButtonClass}
                aria-label={`کاهش ${label}`}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <div className="w-16">
                <Input
                  type="number"
                  dir="ltr"
                  disabled={disabled}
                  value={value[key]}
                  onChange={(e) => update(key, e.target.value)}
                  className="h-8 px-2 py-1 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
              </div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => update(key, String(numericValue + 1))}
                className={stepperButtonClass}
                aria-label={`افزایش ${label}`}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
