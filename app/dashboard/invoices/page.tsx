import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { InvoiceListPage } from "@/features/pre-invoices/components/invoice-list-page";

export default function InvoicesPage() {
  return (
    <PermissionGuard
      permission={["sales.invoices.view", "sales.invoices.manage"]}
    >
      <InvoiceListPage />
    </PermissionGuard>
  );
}
