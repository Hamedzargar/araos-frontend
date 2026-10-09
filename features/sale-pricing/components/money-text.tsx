import { cn, formatPrice } from "@/lib/utils";

interface MoneyTextProps {
  dollar: number | null | undefined;
  toman: number | null | undefined;
  className?: string;
}

/**
 * Dual-currency money display. Toman is the human-facing snapshot, dollar is
 * the calculation source — both are always shown together.
 */
export function MoneyText({ dollar, toman, className }: MoneyTextProps) {
  if (dollar == null && toman == null) {
    return <span className="text-gray-400">—</span>;
  }

  return (
    <div className={cn("flex flex-col items-start gap-0.5", className)}>
      <span className="text-sm font-medium text-gray-900">
        {toman != null ? `${formatPrice(toman)} تومان` : "—"}
      </span>
      <span className="text-xs text-gray-500" dir="ltr">
        {dollar != null ? `$${dollar.toLocaleString()}` : "—"}
      </span>
    </div>
  );
}
