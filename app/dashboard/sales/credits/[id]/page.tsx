"use client";

import { useParams } from "next/navigation";
import { SaleCreditChecklistPage } from "@/features/credits/components/sale-credit-checklist-page";

export default function SaleCreditChecklistRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <SaleCreditChecklistPage invoiceId={id} />;
}
