"use client";

import { useParams } from "next/navigation";
import { SupplyOrderDetailPage } from "@/features/supply-orders/components/supply-order-detail-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function SupplyOrderDetailRoute() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params.id);
  if (Number.isNaN(orderId)) return null;
  return (
    <PermissionGuard
      permission={[
        "supply.officer",
        "supply.printed-officer",
        "supply.manager",
        "supply.printed-manager",
      ]}
    >
      <SupplyOrderDetailPage orderId={orderId} />
    </PermissionGuard>
  );
}
