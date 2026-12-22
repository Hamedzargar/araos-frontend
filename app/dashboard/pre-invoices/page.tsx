import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { PreInvoiceControlCenter } from "@/features/pre-invoices/components/pre-invoice-control-center";

export default function PreInvoicesPage() {
  return (
    <PermissionGuard
      permission={["sales.pre-invoices.view", "sales.pre-invoices.manage"]}
    >
      <PreInvoiceControlCenter />
    </PermissionGuard>
  );
}
