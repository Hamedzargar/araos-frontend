import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { SaleCreditListingPage } from "@/features/credits/components/sale-credit-listing-page";

export default function SaleCreditsRoute() {
  return (
    <PermissionGuard
      permission={["sales.credits.view", "sales.credits.manage"]}
    >
      <SaleCreditListingPage />
    </PermissionGuard>
  );
}
