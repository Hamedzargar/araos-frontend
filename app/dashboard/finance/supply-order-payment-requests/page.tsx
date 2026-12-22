import { SupplyPaymentRequestsPage } from "@/features/supply-order-finance/components/supply-payment-requests-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function SupplyPaymentRequestsRoute() {
  return (
    <PermissionGuard
      permission={[
        "finance.supply-order-payment-requests.view",
        "finance.supply-order-payment-requests.manage",
      ]}
    >
      <SupplyPaymentRequestsPage />
    </PermissionGuard>
  );
}
