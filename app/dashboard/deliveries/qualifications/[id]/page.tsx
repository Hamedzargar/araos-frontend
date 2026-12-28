"use client";

import { useParams } from "next/navigation";
import { OrderQualificationPage } from "@/features/deliveries/components/order-qualification-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function OrderQualificationRoute() {
  const params = useParams<{ id: string }>();
  const invoiceId = Number(params.id);
  if (Number.isNaN(invoiceId)) return null;
  return (
    <PermissionGuard
      permission={[
        "production.deliveries.view",
        "production.deliveries.manage",
        "crm.happy-calls.evaluate",
      ]}
    >
      <OrderQualificationPage invoiceId={invoiceId} />
    </PermissionGuard>
  );
}
