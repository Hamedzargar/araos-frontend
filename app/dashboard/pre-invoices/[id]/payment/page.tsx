"use client";

import { useParams } from "next/navigation";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { PreInvoicePaymentPage } from "@/features/pre-invoices/components/pre-invoice-payment-page";

export default function PreInvoicePaymentRoute() {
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
      <PreInvoicePaymentPage id={id} />
    </PermissionGuard>
  );
}
