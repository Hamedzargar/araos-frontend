import { cn } from "@/lib/utils";

type ProgressTone =
  | "main"
  | "green"
  | "amber"
  | "red"
  | "blue"
  | "gray"
  | "orange";

const PROGRESS_TONE_CLASSES: Record<ProgressTone, string> = {
  main: "bg-main-600",
  green: "bg-green-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
  blue: "bg-blue-500",
  gray: "bg-gray-600",
  orange: "bg-orange-500",
};

interface ProgressProps {
  /** Percentage between 0 and 100. */
  value: number;
  tone?: ProgressTone;
  className?: string;
}

export function Progress({ value, tone = "main", className }: ProgressProps) {
  const percentage = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-gray-100", className)}>
      <div
        className={cn("h-full rounded-full transition-all", PROGRESS_TONE_CLASSES[tone])}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
