import { cn } from "@/lib/utils";

export interface FilterPillOption<T extends string = string> {
  value: T;
  label: string;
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
        "inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1",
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
          </button>
        );
      })}
    </div>
  );
}
