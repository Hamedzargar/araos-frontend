"use client";

import { useParams } from "next/navigation";
import { FinanceCreditDetailPage } from "@/features/credits/components/finance-credit-detail-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function FinanceCreditDetailRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return (
    <PermissionGuard
      permission={["finance.credits.view", "finance.credits.manage"]}
    >
      <FinanceCreditDetailPage creditId={id} />
    </PermissionGuard>
  );
}
