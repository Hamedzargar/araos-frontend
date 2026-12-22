import { ProductFormPage } from "@/features/products/components/product-form-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CreateProductPage() {
  return (
    <PermissionGuard permission="products.manage">
      <ProductFormPage />
    </PermissionGuard>
  );
}
