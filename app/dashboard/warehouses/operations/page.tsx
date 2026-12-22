import { WarehouseStockSection } from "@/features/warehouses/components/warehouse-stock-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function WarehouseOperationsPage() {
  return (
    <PermissionGuard permission={["warehouses.view", "warehouses.manage"]}>
      <WarehouseStockSection />
    </PermissionGuard>
  );
}
