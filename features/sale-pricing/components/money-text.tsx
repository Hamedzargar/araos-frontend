import { cn, formatPrice } from "@/lib/utils";

interface MoneyTextProps {
  dollar: number | null | undefined;
  rial: number | null | undefined;
  className?: string;
}

/**
 * Dual-currency money display. Rial is the human-facing snapshot, dollar is
 * the calculation source — both are always shown together.
 */
export function MoneyText({ dollar, rial, className }: MoneyTextProps) {
  if (dollar == null && rial == null) {
    return <span className="text-gray-400">—</span>;
  }

  return (
    <div className={cn("flex flex-col items-start gap-0.5", className)}>
      <span className="text-sm font-medium text-gray-900">
        {rial != null ? `${formatPrice(rial)} ریال` : "—"}
      </span>
      <span className="text-xs text-gray-500" dir="ltr">
        {dollar != null ? `$${dollar.toLocaleString()}` : "—"}
      </span>
    </div>
  );
}
