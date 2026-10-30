import { cn } from "@/lib/utils";

export interface FilterPillOption<T extends string = string> {
  value: T;
  label: string;
  /** Optional count rendered next to the label (e.g. a stage tally). */
  count?: number;
}

interface FilterPillsProps<T extends string> {
  options: readonly FilterPillOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** Segmented pill filter (e.g. همه / فعال / غیرفعال). */
export function FilterPills<T extends string>({
  options,
  value,
  onChange,
  className,
}: FilterPillsProps<T>) {
  return (
    <div
      className={cn(
        "inline-flex flex-wrap items-center gap-1 rounded-lg border border-gray-200 bg-white p-1",
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              active
                ? "bg-main-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            )}
          >
            {option.label}
            {option.count != null && (
              <span
                className={cn(
                  "mr-1.5 tabular-nums",
                  active ? "text-white/80" : "text-gray-400"
                )}
              >
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
