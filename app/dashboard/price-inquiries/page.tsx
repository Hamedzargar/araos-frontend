import { SupplyPriceInquiriesPage } from "@/features/price-inquiries/components/supply-price-inquiries-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function SupplyPriceInquiriesRoute() {
  return (
    <PermissionGuard
      permission={[
        "supply.officer",
        "supply.printed-officer",
        "supply.manager",
        "supply.printed-manager",
      ]}
    >
      <SupplyPriceInquiriesPage />
    </PermissionGuard>
  );
}
