"use client";

import { useParams } from "next/navigation";
import { WarehouseFormPage } from "@/features/warehouses/components/warehouse-form-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function EditWarehousePage() {
  const params = useParams<{ id: string }>();
  const warehouseId = Number(params.id);
  if (Number.isNaN(warehouseId)) return null;
  return (
    <PermissionGuard permission={["warehouses.view", "warehouses.manage"]}>
      <WarehouseFormPage warehouseId={warehouseId} />
    </PermissionGuard>
  );
}
