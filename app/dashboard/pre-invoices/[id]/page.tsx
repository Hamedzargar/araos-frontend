"use client";

import { useParams } from "next/navigation";
import { PreInvoiceChecklistPage } from "@/features/pre-invoices/components/pre-invoice-checklist-page";

export default function PreInvoicePage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <PreInvoiceChecklistPage id={id} />;
}
