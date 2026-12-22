"use client";

import { useParams } from "next/navigation";
import { BuyingFormPage } from "@/features/supply-orders/components/buying-form-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function SupplyOrderBuyingRoute() {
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
      <BuyingFormPage orderId={orderId} />
    </PermissionGuard>
  );
}
