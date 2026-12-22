import { CustomerDebtsPage } from "@/features/finance/components/customer-debts-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function FinancePaymentsRoute() {
  return (
    <PermissionGuard
      permission={[
        "finance.customer-debts.view",
        "finance.customer-debts.manage",
      ]}
    >
      <CustomerDebtsPage />
    </PermissionGuard>
  );
}
