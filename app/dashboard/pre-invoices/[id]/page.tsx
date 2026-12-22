"use client";

import { useParams } from "next/navigation";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { PreInvoiceChecklistPage } from "@/features/pre-invoices/components/pre-invoice-checklist-page";

export default function PreInvoicePage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return (
    <PermissionGuard
      permission={[
        "sales.pre-invoices.view",
        "sales.pre-invoices.manage",
        "sales.invoices.view",
        "sales.invoices.manage",
      ]}
    >
      <PreInvoiceChecklistPage id={id} />
    </PermissionGuard>
  );
}
