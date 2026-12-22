"use client";

import { useParams } from "next/navigation";
import { FinancePreInvoiceDetailPage } from "@/features/finance/components/finance-pre-invoice-detail-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function FinancePreInvoicePage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return (
    <PermissionGuard
      permission={["finance.pre-invoices.view", "finance.pre-invoices.manage"]}
    >
      <FinancePreInvoiceDetailPage id={id} />
    </PermissionGuard>
  );
}
