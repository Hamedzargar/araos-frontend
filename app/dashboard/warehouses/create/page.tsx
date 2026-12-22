import { WarehouseFormPage } from "@/features/warehouses/components/warehouse-form-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CreateWarehousePage() {
  return (
    <PermissionGuard permission="warehouses.manage">
      <WarehouseFormPage />
    </PermissionGuard>
  );
}
