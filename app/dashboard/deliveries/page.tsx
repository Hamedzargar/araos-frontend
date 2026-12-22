import { DeliveryListPage } from "@/features/deliveries/components/delivery-list-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function DeliveriesPage() {
  return (
    <PermissionGuard
      permission={["production.deliveries.view", "production.deliveries.manage"]}
    >
      <DeliveryListPage />
    </PermissionGuard>
  );
}
