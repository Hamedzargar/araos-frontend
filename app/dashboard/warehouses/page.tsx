import { WarehouseSection } from "@/features/warehouses/components/warehouse-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function WarehousesPage() {
  return (
    <PermissionGuard permission={["warehouses.view", "warehouses.manage"]}>
      <WarehouseSection />
    </PermissionGuard>
  );
}
