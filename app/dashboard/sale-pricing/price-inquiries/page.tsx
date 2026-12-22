import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { SalePriceInquiriesPage } from "@/features/price-inquiries/components/sale-price-inquiries-page";

export default function SalePriceInquiriesRoute() {
  return (
    <PermissionGuard
      permission={[
        "sales.price-inquiries.view",
        "sales.price-inquiries.manage",
      ]}
    >
      <SalePriceInquiriesPage />
    </PermissionGuard>
  );
}
