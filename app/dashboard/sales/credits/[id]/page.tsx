"use client";

import { useParams } from "next/navigation";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { SaleCreditChecklistPage } from "@/features/credits/components/sale-credit-checklist-page";

export default function SaleCreditChecklistRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return (
    <PermissionGuard
      permission={["sales.credits.view", "sales.credits.manage"]}
    >
      <SaleCreditChecklistPage invoiceId={id} />
    </PermissionGuard>
  );
}
