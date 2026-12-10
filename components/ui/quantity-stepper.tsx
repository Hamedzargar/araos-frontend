"use client";

import { Minus, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  className?: string;
}

const stepperButtonClass =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40";

/** Compact minus / value / plus stepper (number input arrows hidden). */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max,
  disabled = false,
  className,
}: QuantityStepperProps) {
  const clamp = (next: number) => {
    let v = Math.max(min, next);
    if (max != null) v = Math.min(max, v);
    return v;
  };

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <button
        type="button"
        disabled={disabled || value <= min}
        onClick={() => onChange(clamp(value - 1))}
        className={stepperButtonClass}
        aria-label="کاهش تعداد"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <div className="w-16">
        <Input
          type="number"
          dir="ltr"
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value) || min))}
          className="h-8 px-2 py-1 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
      </div>
      <button
        type="button"
        disabled={disabled || (max != null && value >= max)}
        onClick={() => onChange(clamp(value + 1))}
        className={stepperButtonClass}
        aria-label="افزایش تعداد"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
