import { cn } from "@/lib/utils";
import { MIN_PROFIT_MARGIN } from "../types";

/** Markup-on-cost percentage. Null when supply is 0/missing. */
export function ProfitMargin({ value }: { value: number | null | undefined }) {
  if (value == null) return <span className="text-gray-400">—</span>;

  const tone = value < MIN_PROFIT_MARGIN ? "text-red-600" : "text-green-600";

  return (
    <span className={cn("text-sm font-medium", tone)}>{value.toFixed(2)}%</span>
  );
}
