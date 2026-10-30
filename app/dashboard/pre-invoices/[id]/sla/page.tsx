"use client";

import { useParams } from "next/navigation";
import { PreInvoiceSlaPage } from "@/features/pre-invoices/components/pre-invoice-sla-page";

export default function PreInvoiceSlaRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <PreInvoiceSlaPage id={id} />;
}
