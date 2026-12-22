"use client";

import { useParams } from "next/navigation";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { PreInvoiceSlaPage } from "@/features/pre-invoices/components/pre-invoice-sla-page";

export default function PreInvoiceSlaRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return (
    <PermissionGuard
      permission={[
        "sales.pre-invoices.manage",
        "sales.invoices.manage",
      ]}
    >
      <PreInvoiceSlaPage id={id} />
    </PermissionGuard>
  );
}
