"use client";

import { useParams } from "next/navigation";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { PreInvoiceDocument } from "@/features/pre-invoices/components/pre-invoice-document";

export default function PreInvoiceDocumentPage() {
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
      <PreInvoiceDocument id={id} />
    </PermissionGuard>
  );
}
