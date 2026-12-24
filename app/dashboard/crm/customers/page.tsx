import { CustomerSection } from "@/features/customers/components/customer-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CustomersPage() {
  return (
    <PermissionGuard
      permission={[
        "crm.customers.view",
        "crm.customers.manage",
        "crm.leads.manage",
      ]}
    >
      <CustomerSection />
    </PermissionGuard>
  );
}
