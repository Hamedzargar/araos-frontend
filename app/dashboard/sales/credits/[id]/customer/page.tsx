"use client";

import { useParams } from "next/navigation";
import { SaleCreditCustomerConfirmationPage } from "@/features/credits/components/sale-credit-customer-confirmation-page";

export default function SaleCreditCustomerRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <SaleCreditCustomerConfirmationPage invoiceId={id} />;
}
