import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { SalePricingSection } from "@/features/sale-pricing/components/sale-pricing-section";

export default function SalePricingPage() {
  return (
    <PermissionGuard
      permission={["sale-pricing.view", "sale-pricing.manage"]}
    >
      <SalePricingSection />
    </PermissionGuard>
  );
}
