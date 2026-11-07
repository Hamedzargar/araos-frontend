"use client";

import { useParams } from "next/navigation";
import { SupplyWarehouseApprovalPage } from "@/features/supply-orders/components/supply-warehouse-approval-page";

export default function SupplyOrderWarehouseApprovalRoute() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params.id);
  if (Number.isNaN(orderId)) return null;
  return <SupplyWarehouseApprovalPage orderId={orderId} />;
}
