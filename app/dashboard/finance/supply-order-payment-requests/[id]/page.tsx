"use client";

import { useParams } from "next/navigation";
import { SupplyPaymentRequestDetailPage } from "@/features/supply-order-finance/components/supply-payment-request-detail-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function SupplyPaymentRequestDetailRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return (
    <PermissionGuard
      permission={[
        "finance.supply-order-payment-requests.view",
        "finance.supply-order-payment-requests.manage",
      ]}
    >
      <SupplyPaymentRequestDetailPage id={id} />
    </PermissionGuard>
  );
}
