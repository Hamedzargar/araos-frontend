import { Badge } from "@/components/ui/badge";

/**
 * Sale status cell shared by the Products and Bundles tabs: an active/inactive
 * badge plus an optional re-review pill when the supply price changed.
 */
export function SaleStatusBadges({
  active,
  needSaleReview,
}: {
  active: boolean;
  needSaleReview?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <Badge tone={active ? "green" : "red"}>
        {active ? "فعال" : "غیر فعال"}
      </Badge>
      {needSaleReview && (
        <Badge tone="amber">نیاز به بازبینی قیمت فروش</Badge>
      )}
    </div>
  );
}
