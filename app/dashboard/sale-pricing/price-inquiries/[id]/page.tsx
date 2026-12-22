"use client";

import { useParams } from "next/navigation";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { SalePriceInquiryDetailPage } from "@/features/price-inquiries/components/sale-price-inquiry-detail-page";

export default function SalePriceInquiryDetailRoute() {
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);
  if (Number.isNaN(productId)) return null;
  return (
    <PermissionGuard
      permission={[
        "sales.price-inquiries.view",
        "sales.price-inquiries.manage",
      ]}
    >
      <SalePriceInquiryDetailPage productId={productId} />
    </PermissionGuard>
  );
}
