"use client";

import { useParams } from "next/navigation";
import { PreInvoiceDocument } from "@/features/pre-invoices/components/pre-invoice-document";

export default function PreInvoiceDocumentPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <PreInvoiceDocument id={id} />;
}
