"use client";

import { useParams } from "next/navigation";
import { PayPaymentOrderPage } from "@/features/supply-order-finance/components/pay-payment-order-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function PayPaymentOrderRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return (
    <PermissionGuard
      permission={[
        "finance.supply-order-payment-orders.view",
        "finance.supply-order-payment-orders.manage",
        "finance.supply-order-payment-orders.pay",
      ]}
    >
      <PayPaymentOrderPage paymentOrderId={id} />
    </PermissionGuard>
  );
}
