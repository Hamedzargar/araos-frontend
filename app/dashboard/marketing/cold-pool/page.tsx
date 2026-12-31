"use client";

import { LeadPoolSection } from "@/features/leads/components/lead-pool-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import {
  hasPermission,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";

export default function ColdPoolPage() {
  const { data: permissions } = usePermissions();
  const isMarketingPoolUser =
    hasPermission(permissions, "marketing.leads.pools.view") ||
    hasPermission(permissions, "marketing.leads.view") ||
    hasPermission(permissions, "marketing.leads.manage");
  const coldPoolSource = isMarketingPoolUser ? "marketing" : "sales";

  return (
    <PermissionGuard
      permission={[
        "marketing.leads.pools.view",
        "marketing.leads.view",
        "sales.leads.super-negotiator",
      ]}
    >
      <LeadPoolSection
        title="استخر سرد"
        description="لیدهای سرد معتبر با دلیل توقف — قابل پیگیری مجدد"
        stage="cold_pool"
        statsKey="cold_pool"
        coldPoolSource={coldPoolSource}
        stats={[
          { key: "total", label: "کل لیدهای سرد" },
          { key: "follow_up_this_week", label: "پیگیری این هفته", tone: "amber" },
          { key: "refollowable", label: "قابل پیگیری مجدد", tone: "green" },
        ]}
      />
    </PermissionGuard>
  );
}
