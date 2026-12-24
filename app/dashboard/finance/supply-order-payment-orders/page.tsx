import { SupplyPaymentOrdersPage } from "@/features/supply-order-finance/components/supply-payment-orders-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function SupplyPaymentOrdersRoute() {
  return (
    <PermissionGuard
      permission={[
        "finance.supply-order-payment-orders.view",
        "finance.supply-order-payment-orders.manage",
        "finance.supply-order-payment-orders.pay",
      ]}
    >
      <SupplyPaymentOrdersPage />
    </PermissionGuard>
  );
}
