"use client";

import { useParams } from "next/navigation";
import { ProductDetail } from "@/features/products/components/product-detail";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function ProductDetailViewPage() {
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);

  if (Number.isNaN(productId)) {
    return null;
  }

  return (
    <PermissionGuard permission={["products.view", "products.manage"]}>
      <ProductDetail productId={productId} />
    </PermissionGuard>
  );
}
