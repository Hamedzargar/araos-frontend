"use client";

import { useParams } from "next/navigation";
import { PreInvoicePaymentPage } from "@/features/pre-invoices/components/pre-invoice-payment-page";

export default function PreInvoicePaymentRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <PreInvoicePaymentPage id={id} />;
}
