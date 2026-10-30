"use client";

import { useParams } from "next/navigation";
import { SupplyOrderDetailPage } from "@/features/supply-orders/components/supply-order-detail-page";

export default function SupplyOrderDetailRoute() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params.id);
  if (Number.isNaN(orderId)) return null;
  return <SupplyOrderDetailPage orderId={orderId} />;
}
