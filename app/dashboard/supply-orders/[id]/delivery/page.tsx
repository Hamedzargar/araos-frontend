"use client";

import { useParams } from "next/navigation";
import { SupplyDeliveryPage } from "@/features/supply-orders/components/supply-delivery-page";

export default function SupplyOrderDeliveryRoute() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params.id);
  if (Number.isNaN(orderId)) return null;
  return <SupplyDeliveryPage orderId={orderId} />;
}
