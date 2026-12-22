import { SupplyOrderFormPage } from "@/features/supply-orders/components/supply-order-form-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CreateSupplyOrderPage() {
  return (
    <PermissionGuard
      permission={[
        "supply.officer",
        "supply.printed-officer",
        "supply.manager",
        "supply.printed-manager",
      ]}
    >
      <SupplyOrderFormPage />
    </PermissionGuard>
  );
}
