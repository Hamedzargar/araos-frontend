import { cn } from "@/lib/utils";

interface SlaTimerProps {
  /** Remaining minutes. */
  minutes: number;
  /** Total minutes represented by the full ring. */
  total?: number;
  size?: number;
  className?: string;
}

/** Circular SLA countdown (e.g. "23:00"), colour-coded by remaining time. */
export function SlaTimer({
  minutes,
  total = 60,
  size = 56,
  className,
}: SlaTimerProps) {
  const safeMinutes = Math.max(0, minutes);
  const ratio = total > 0 ? Math.min(1, safeMinutes / total) : 0;
  const radius = (size - 6) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * ratio;

  const tone =
    safeMinutes <= 0
      ? "text-red-500"
      : safeMinutes <= 15
        ? "text-amber-500"
        : "text-green-500";

  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  const label = `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;

  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={4}
          className="text-gray-200"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={4}
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
          className={tone}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-gray-700">
        {label}
      </span>
    </div>
  );
}
