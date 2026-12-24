"use client";

import { useParams } from "next/navigation";
import { SupplyPriceInquiryDetailPage } from "@/features/price-inquiries/components/supply-price-inquiry-detail-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function SupplyPriceInquiryDetailRoute() {
  const params = useParams<{ id: string }>();
  const requestId = Number(params.id);
  if (Number.isNaN(requestId)) return null;
  return (
    <PermissionGuard
      permission={[
        "supply.officer",
        "supply.printed-officer",
        "supply.manager",
        "supply.printed-manager",
      ]}
    >
      <SupplyPriceInquiryDetailPage requestId={requestId} />
    </PermissionGuard>
  );
}
