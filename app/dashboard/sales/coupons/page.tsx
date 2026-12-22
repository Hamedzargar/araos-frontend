import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { SalesCouponsPage } from "@/features/sales-coupons/components/sales-coupons-page";

export default function SalesCouponsRoute() {
  return (
    <PermissionGuard
      permission={["sales.coupons.view", "sales.coupons.manage"]}
    >
      <SalesCouponsPage />
    </PermissionGuard>
  );
}
