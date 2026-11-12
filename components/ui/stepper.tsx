import { cn } from "@/lib/utils";

export interface StepperStep {
  key: string;
  label: string;
}

interface StepperProps {
  steps: readonly StepperStep[];
  current: number;
  /** Steps already completed; when omitted, all steps before `current` are done. */
  completed?: ReadonlySet<string>;
  onStepClick?: (index: number) => void;
  /** When false, all steps stay clickable (e.g. alternative outcomes). Defaults to true. */
  disableFuture?: boolean;
  className?: string;
}

/** Pill stepper used by wizards: numbered pills, done checkmarks, disabled future steps. */
export function Stepper({
  steps,
  current,
  completed,
  onStepClick,
  disableFuture = true,
  className,
}: StepperProps) {
  const firstIncomplete = completed
    ? steps.findIndex((step) => !completed.has(step.key))
    : current;

  return (
    <ol className={cn("flex flex-wrap items-center gap-2", className)}>
      {steps.map((step, index) => {
        const active = index === current;
        const done = completed ? completed.has(step.key) : index < current;
        const disabled =
          disableFuture && firstIncomplete !== -1 && index > firstIncomplete;

        return (
          <li key={step.key} className="flex items-center gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={() => !disabled && onStepClick?.(index)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-main-600 text-white"
                  : done
                    ? "cursor-pointer bg-main-100 text-main-700 hover:bg-main-200"
                    : "bg-gray-100 text-gray-500",
                disabled && "cursor-not-allowed opacity-50"
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                  active
                    ? "bg-white/25"
                    : done
                      ? "bg-main-600 text-white"
                      : "bg-gray-300 text-gray-600"
                )}
              >
                {done ? "✓" : index + 1}
              </span>
              {step.label}
            </button>
            {index < steps.length - 1 && (
              <span className="h-px w-4 bg-gray-300" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
