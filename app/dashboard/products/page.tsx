import { ProductSection } from "@/features/products/components/product-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function ProductsPage() {
  return (
    <PermissionGuard permission={["products.view", "products.manage"]}>
      <ProductSection />
    </PermissionGuard>
  );
}
