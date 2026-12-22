import { FinanceCreditListingPage } from "@/features/credits/components/finance-credit-listing-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function FinanceCreditsRoute() {
  return (
    <PermissionGuard
      permission={["finance.credits.view", "finance.credits.manage"]}
    >
      <FinanceCreditListingPage />
    </PermissionGuard>
  );
}
