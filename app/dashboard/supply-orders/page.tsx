import { SupplyOrderSection } from "@/features/supply-orders/components/supply-order-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function SupplyOrdersPage() {
  return (
    <PermissionGuard
      permission={[
        "supply.officer",
        "supply.printed-officer",
        "supply.manager",
        "supply.printed-manager",
      ]}
    >
      <SupplyOrderSection />
    </PermissionGuard>
  );
}
