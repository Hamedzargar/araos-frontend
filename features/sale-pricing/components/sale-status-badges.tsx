import { Badge } from "@/components/ui/badge";
import { MIN_PROFIT_MARGIN } from "../types";

/**
 * Sale status cell shared by the Products and Bundles tabs: an active/inactive
 * badge driven by the profit margin (>= 30% is active), plus an optional
 * re-review pill when the supply price changed.
 */
export function SaleStatusBadges({
  profitMargin,
  needSaleReview,
}: {
  profitMargin: number | null | undefined;
  needSaleReview?: boolean;
}) {
  const active = profitMargin != null && profitMargin >= MIN_PROFIT_MARGIN;

  return (
    <div className="flex items-center gap-2">
      <Badge tone={active ? "green" : "red"}>
        {active ? "فعال" : "غیر فعال"}
      </Badge>
      {needSaleReview && <Badge tone="amber">نیازمند بازبینی</Badge>}
    </div>
  );
}
