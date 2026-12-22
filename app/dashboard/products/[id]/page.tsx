"use client";

import { useParams } from "next/navigation";
import { ProductFormPage } from "@/features/products/components/product-form-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);

  if (Number.isNaN(productId)) {
    return null;
  }

  return (
    <PermissionGuard permission={["products.view", "products.manage"]}>
      <ProductFormPage productId={productId} />
    </PermissionGuard>
  );
}
