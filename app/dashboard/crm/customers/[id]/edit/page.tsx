"use client";

import { useParams } from "next/navigation";
import { CustomerFormPage } from "@/features/customers/components/customer-form-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function EditCustomerPage() {
  const params = useParams<{ id: string }>();
  const customerId = Number(params.id);
  if (Number.isNaN(customerId)) return null;
  return (
    <PermissionGuard permission={["crm.customers.manage", "crm.leads.manage"]}>
      <CustomerFormPage customerId={customerId} />
    </PermissionGuard>
  );
}
