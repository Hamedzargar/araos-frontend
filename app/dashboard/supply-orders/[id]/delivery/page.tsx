"use client";

import { useParams } from "next/navigation";
import { SupplyDeliveryPage } from "@/features/supply-orders/components/supply-delivery-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function SupplyOrderDeliveryRoute() {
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
      <SupplyDeliveryPage orderId={orderId} />
    </PermissionGuard>
  );
}
