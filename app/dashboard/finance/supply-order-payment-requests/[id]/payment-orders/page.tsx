"use client";

import { useParams } from "next/navigation";
import { CreatePaymentOrderPage } from "@/features/supply-order-finance/components/create-payment-order-page";

export default function CreatePaymentOrderRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <CreatePaymentOrderPage requestId={id} />;
}
