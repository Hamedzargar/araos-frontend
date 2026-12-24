"use client";

import { useParams } from "next/navigation";
import { SupplyWarehouseApprovalPage } from "@/features/supply-orders/components/supply-warehouse-approval-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function SupplyOrderWarehouseApprovalRoute() {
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
        "warehouses.manage",
        "warehouses.view",
      ]}
    >
      <SupplyWarehouseApprovalPage orderId={orderId} />
    </PermissionGuard>
  );
}
