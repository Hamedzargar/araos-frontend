"use client";

import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { useCrmMyLeads } from "../hooks/use-leads";
import { LeadStageBadge } from "./lead-status-badge";

/** CRM cartable: second leads assigned to the acting prospector (no «request lead»). */
export function CrmLeadCartable() {
  const router = useRouter();
  const { data, isLoading } = useCrmMyLeads({ per_page: 50 });
  const leads = data?.data ?? [];

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="کارتابل لیدهای CRM"
        description="لیدهای دوم تخصیص‌یافته به شما"
      />

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : leads.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          لیدی به شما تخصیص نیافته است.
        </p>
      ) : (
        <div className="space-y-3">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 p-4"
            >
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {lead.full_name ?? `لید #${lead.id}`}
                </p>
                <p className="text-xs text-gray-500">
                  {lead.organization_name ?? "—"} ·{" "}
                  {lead.organizational_unit_label ?? lead.organizational_unit}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <LeadStageBadge stage={lead.stage} />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    router.push(`/dashboard/marketing/leads/${lead.id}/funnel`)
                  }
                >
                  ادامه
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
