"use client";

import { useParams } from "next/navigation";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { SaleCreditCustomerConfirmationPage } from "@/features/credits/components/sale-credit-customer-confirmation-page";

export default function SaleCreditCustomerRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return (
    <PermissionGuard permission="sales.credits.manage">
      <SaleCreditCustomerConfirmationPage invoiceId={id} />
    </PermissionGuard>
  );
}
