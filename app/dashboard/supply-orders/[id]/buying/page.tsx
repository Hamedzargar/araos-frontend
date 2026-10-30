"use client";

import { useParams } from "next/navigation";
import { BuyingFormPage } from "@/features/supply-orders/components/buying-form-page";

export default function SupplyOrderBuyingRoute() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params.id);
  if (Number.isNaN(orderId)) return null;
  return <BuyingFormPage orderId={orderId} />;
}
