import { CouponBudgetPage } from "@/features/finance-coupon-budgets/components/coupon-budget-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CouponBudgetRoute() {
  return (
    <PermissionGuard
      permission={[
        "finance.coupon-budgets.view",
        "finance.coupon-budgets.manage",
      ]}
    >
      <CouponBudgetPage />
    </PermissionGuard>
  );
}
