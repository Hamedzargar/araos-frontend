"use client";

import { useParams } from "next/navigation";
import { FinancePreInvoiceDetailPage } from "@/features/finance/components/finance-pre-invoice-detail-page";

export default function FinancePreInvoicePage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <FinancePreInvoiceDetailPage id={id} />;
}
