import { cn } from "@/lib/utils";

type StackedBarTone =
  | "main"
  | "green"
  | "amber"
  | "red"
  | "blue"
  | "gray"
  | "dark";

const STACKED_BAR_TONE_CLASSES: Record<StackedBarTone, string> = {
  main: "bg-main-600",
  green: "bg-green-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
  blue: "bg-blue-500",
  gray: "bg-gray-300",
  dark: "bg-gray-800",
};

export interface StackedBarSegment {
  value: number;
  tone: StackedBarTone;
}

interface StackedBarProps {
  segments: readonly StackedBarSegment[];
  className?: string;
}

/** Multi-segment progress bar; segment widths are proportional to their values. */
export function StackedBar({ segments, className }: StackedBarProps) {
  const total = segments.reduce(
    (sum, segment) => sum + Math.max(0, segment.value),
    0
  );

  return (
    <div
      className={cn(
        "flex h-1.5 w-full overflow-hidden rounded-full bg-gray-200",
        className
      )}
    >
      {total > 0 &&
        segments.map((segment, index) => (
          <div
            key={index}
            className={cn("h-full", STACKED_BAR_TONE_CLASSES[segment.tone])}
            style={{ width: `${(Math.max(0, segment.value) / total) * 100}%` }}
          />
        ))}
    </div>
  );
}
