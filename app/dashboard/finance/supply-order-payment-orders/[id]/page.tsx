"use client";

import { useParams } from "next/navigation";
import { PayPaymentOrderPage } from "@/features/supply-order-finance/components/pay-payment-order-page";

export default function PayPaymentOrderRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <PayPaymentOrderPage paymentOrderId={id} />;
}
