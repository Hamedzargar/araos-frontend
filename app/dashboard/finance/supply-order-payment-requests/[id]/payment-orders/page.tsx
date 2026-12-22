"use client";

import { useParams } from "next/navigation";
import { CreatePaymentOrderPage } from "@/features/supply-order-finance/components/create-payment-order-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CreatePaymentOrderRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return (
    <PermissionGuard permission="finance.supply-order-payment-orders.manage">
      <CreatePaymentOrderPage requestId={id} />
    </PermissionGuard>
  );
}
