"use client";

import { useParams } from "next/navigation";
import { SupplyPaymentRequestDetailPage } from "@/features/supply-order-finance/components/supply-payment-request-detail-page";

export default function SupplyPaymentRequestDetailRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <SupplyPaymentRequestDetailPage id={id} />;
}
