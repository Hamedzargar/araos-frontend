import { cn } from "@/lib/utils";

export interface TabItem<T extends string = string> {
  key: T;
  label: string;
}

interface TabsProps<T extends string> {
  items: readonly TabItem<T>[];
  value: T;
  onChange: (key: T) => void;
  /** "fill" stretches tabs across the row; "content" sizes each to its label. */
  variant?: "fill" | "content";
  /** Active underline/text tone. */
  tone?: "main" | "dark";
  className?: string;
}

/** Full-width underline navigation tabs. */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  variant = "fill",
  tone = "main",
  className,
}: TabsProps<T>) {
  return (
    <div className={cn("flex w-full border-b border-gray-200", className)}>
      {items.map((item) => {
        const active = value === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onChange(item.key)}
            className={cn(
              "-mb-px border-b-2 px-4 py-3 text-sm font-medium transition-colors",
              variant === "fill" && "flex-1",
              active
                ? tone === "dark"
                  ? "border-gray-900 text-gray-900"
                  : "border-main-600 text-main-600"
                : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
