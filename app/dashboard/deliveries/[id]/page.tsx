"use client";

import { useParams } from "next/navigation";
import { DeliveryDetailPage } from "@/features/deliveries/components/delivery-detail-page";

export default function DeliveryDetailRoute() {
  const params = useParams<{ id: string }>();
  const invoiceId = Number(params.id);
  if (Number.isNaN(invoiceId)) return null;
  return <DeliveryDetailPage invoiceId={invoiceId} />;
}
