"use client";

import { useParams } from "next/navigation";
import { DeliveryDetailPage } from "@/features/deliveries/components/delivery-detail-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function DeliveryDetailRoute() {
  const params = useParams<{ id: string }>();
  const invoiceId = Number(params.id);
  if (Number.isNaN(invoiceId)) return null;
  return (
    <PermissionGuard
      permission={["production.deliveries.view", "production.deliveries.manage"]}
    >
      <DeliveryDetailPage invoiceId={invoiceId} />
    </PermissionGuard>
  );
}
