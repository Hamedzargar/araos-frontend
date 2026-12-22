import { Suspense } from "react";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { SalesMeetingsCartable } from "@/features/sales-meetings/components/sales-meetings-cartable";

export default function SalesMeetingsPage() {
  return (
    <PermissionGuard
      permission={[
        "sales.meetings.view",
        "sales.meetings.manage",
        "sales.leads.negotiate",
        "sales.leads.super-negotiator",
      ]}
    >
      <Suspense>
        <SalesMeetingsCartable />
      </Suspense>
    </PermissionGuard>
  );
}
