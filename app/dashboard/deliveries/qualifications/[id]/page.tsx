"use client";

import { useParams } from "next/navigation";
import { OrderQualificationPage } from "@/features/deliveries/components/order-qualification-page";

export default function OrderQualificationRoute() {
  const params = useParams<{ id: string }>();
  const invoiceId = Number(params.id);
  if (Number.isNaN(invoiceId)) return null;
  return <OrderQualificationPage invoiceId={invoiceId} />;
}
