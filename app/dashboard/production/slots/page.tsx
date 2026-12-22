import { ProductionSlotsPage } from "@/features/production-slots/components/production-slots-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function ProductionSlotsRoute() {
  return (
    <PermissionGuard
      permission={["production.slots.view", "production.slots.manage"]}
    >
      <ProductionSlotsPage />
    </PermissionGuard>
  );
}
