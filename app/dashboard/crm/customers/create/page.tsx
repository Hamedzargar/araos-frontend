import { CustomerFormPage } from "@/features/customers/components/customer-form-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CreateCustomerPage() {
  return (
    <PermissionGuard permission="crm.customers.manage">
      <CustomerFormPage />
    </PermissionGuard>
  );
}
