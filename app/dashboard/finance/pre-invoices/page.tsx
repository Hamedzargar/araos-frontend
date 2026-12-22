import { FinancePreInvoicesSection } from "@/features/finance/components/finance-pre-invoices-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function FinancePreInvoicesPage() {
  return (
    <PermissionGuard
      permission={["finance.pre-invoices.view", "finance.pre-invoices.manage"]}
    >
      <FinancePreInvoicesSection />
    </PermissionGuard>
  );
}
