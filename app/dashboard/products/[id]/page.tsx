"use client";

import { useParams } from "next/navigation";
import { ProductFormPage } from "@/features/products/components/product-form-page";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);

  if (Number.isNaN(productId)) {
    return null;
  }

  return <ProductFormPage productId={productId} />;
}
