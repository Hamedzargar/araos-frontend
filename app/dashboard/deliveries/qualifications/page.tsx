import { OrderQualificationListPage } from "@/features/deliveries/components/order-qualification-list-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function OrderQualificationsPage() {
  return (
    <PermissionGuard
      permission={[
        "production.deliveries.view",
        "production.deliveries.manage",
        "crm.happy-calls.evaluate",
      ]}
    >
      <OrderQualificationListPage />
    </PermissionGuard>
  );
}
