"use client";

import { useParams } from "next/navigation";
import { CustomerDetail } from "@/features/customers/components/customer-detail";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const customerId = Number(params.id);
  if (Number.isNaN(customerId)) return null;
  return (
    <PermissionGuard
      permission={[
        "crm.customers.view",
        "crm.customers.manage",
        "crm.leads.manage",
      ]}
    >
      <CustomerDetail customerId={customerId} />
    </PermissionGuard>
  );
}
