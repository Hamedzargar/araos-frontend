"use client";

// features/leads/components/lead-sla-countdown.tsx
import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// sady: بدون ثانیه — فقط ساعت و دقیقه (برای SLAهای کمتر از یک دقیقه ثانیه نمایش داده می‌شود)
function formatRemaining(ms: number, includeSeconds = false): string {
  const safeMs = Math.max(0, ms);
  const pad = (value: number) => String(value).padStart(2, "0");
  if (includeSeconds) {
    const totalSeconds = Math.floor(safeMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  const totalMinutes = Math.floor(safeMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${pad(hours)}:${pad(minutes)}`;
}

interface LeadSlaCountdownProps {
  deadline?: string | null;
  releasedReason?: string | null;
  // sady: مدت کل SLA برای محاسبه درصد سپری‌شده (زرد شدن از ۷۰٪ به بعد)
  slaMinutes?: number | null;
}

/** sady: شمارش معکوس مهلت SLA؛ پس از پایان فقط «منقضی شده» */
export function LeadSlaCountdown({
  deadline,
  releasedReason,
  slaMinutes,
}: LeadSlaCountdownProps) {
  const deadlineMs = deadline ? new Date(deadline).getTime() : null;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (deadlineMs == null || releasedReason === "sla") return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [deadlineMs, releasedReason]);

  const expired =
    releasedReason === "sla" ||
    (deadlineMs != null && !Number.isNaN(deadlineMs) && deadlineMs - now <= 0);

  if (expired) {
    return <Badge tone="red">منقضی شده</Badge>;
  }

  if (deadlineMs == null || Number.isNaN(deadlineMs)) return null;

  const remainingMs = deadlineMs - now;
  const totalMs = slaMinutes && slaMinutes > 0 ? slaMinutes * 60_000 : null;
  // sady: تا ۷۰٪ زمان سپری نشده، رنگ زرد نمی‌شود
  const elapsedRatio = totalMs
    ? Math.min(1, Math.max(0, (totalMs - remainingMs) / totalMs))
    : 0;
  const isWarning = elapsedRatio >= 0.7;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        isWarning
          ? "border-amber-200 bg-amber-50 text-amber-700"
          : "border-green-200 bg-green-50 text-green-700"
      )}
    >
      <Clock className="h-3.5 w-3.5" />
      زمان باقی‌مانده:
      <span dir="ltr" className="font-mono">
        {formatRemaining(remainingMs, totalMs != null && totalMs < 60_000)}
      </span>
    </span>
  );
}
