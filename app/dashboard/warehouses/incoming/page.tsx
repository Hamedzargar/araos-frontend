import { WarehouseIncomingSupplyPage } from "@/features/supply-orders/components/warehouse-incoming-supply-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function WarehouseIncomingSupplyRoute() {
  return (
    <PermissionGuard permission={["warehouses.view", "warehouses.manage"]}>
      <WarehouseIncomingSupplyPage />
    </PermissionGuard>
  );
}
