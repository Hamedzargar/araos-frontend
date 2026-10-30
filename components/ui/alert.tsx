import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type AlertTone = "info" | "success" | "warning" | "danger";

const ALERT_TONE_CLASSES: Record<AlertTone, string> = {
  info: "border-gray-200 bg-gray-50 text-gray-700",
  success: "border-green-200 bg-green-50 text-green-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  danger: "border-red-200 bg-red-50 text-red-800",
};

const ALERT_ICON_CLASSES: Record<AlertTone, string> = {
  info: "text-gray-500",
  success: "text-green-600",
  warning: "text-amber-600",
  danger: "text-red-600",
};

const ALERT_ICONS: Record<
  AlertTone,
  React.ComponentType<{ className?: string }>
> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
};

interface AlertProps {
  tone?: AlertTone;
  title?: string;
  /** Overrides the default tone icon. */
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** Inline callout for contextual notes and warnings. */
export function Alert({
  tone = "info",
  title,
  icon,
  children,
  className,
}: AlertProps) {
  const Icon = ALERT_ICONS[tone];
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-lg border p-4",
        ALERT_TONE_CLASSES[tone],
        className
      )}
    >
      <span className={cn("mt-0.5 shrink-0", ALERT_ICON_CLASSES[tone])}>
        {icon ?? <Icon className="h-5 w-5" />}
      </span>
      <div className="space-y-0.5 text-sm leading-relaxed">
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
