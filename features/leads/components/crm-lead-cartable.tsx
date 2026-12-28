"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useDataTableParams, DataTableSearch } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/ui/stat-card";
import { useCrmCartableStats, useCrmMyLeads } from "../hooks/use-leads";
import type { LeadQueryParams } from "../types";
import { hasUnresolvedDiscrepancy } from "../lib/discrepancy";
import { CartableLeadDetailDrawer } from "./cartable-lead-detail-drawer";
import { DiscrepancyReviewButton } from "./discrepancy-review-button";
import { LeadSlaCountdown } from "./lead-sla-countdown";
import { LeadStageBadge } from "./lead-status-badge";

/** CRM cartable: pending-evaluation and in-progress CRM leads. */
export function CrmLeadCartable() {
  const {
    page,
    perPage,
    sortBy,
    sortDir,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    handlePaginationChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  // sady: فیلتر کارت‌های وضعیت کارتابل CRM (در انتظار ارزیابی / فانل‌های ۲-۱ و ۲-۲)
  const [stageFilter, setStageFilter] = useState<string>("");
  const [mineOnly, setMineOnly] = useState(false);

  const { data: stats } = useCrmCartableStats();

  const { data, isLoading } = useCrmMyLeads({
    page,
    per_page: perPage,
    sort_by: sortBy as LeadQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
    mine: mineOnly || undefined,
    ...(stageFilter ? { stage: stageFilter } : {}),
  });

  const handleStageChange = (next: string) => {
    setStageFilter(next);
    if (pagination.pageIndex !== 0) {
      handlePaginationChange({ ...pagination, pageIndex: 0 });
    }
  };

  const [detailLeadId, setDetailLeadId] = useState<number | null>(null);
  const leads = data?.data ?? [];
  const total = data?.meta?.total ?? 0;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="کارتابل لیدهای CRM"
        description="لیدهای در انتظار ارزیابی و لیدهای ارجاعی و در جریان CRM تخصیص‌یافته به شما"
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="همه"
          value={stats?.total ?? total}
          onClick={() => handleStageChange("")}
          active={stageFilter === ""}
        />
        <StatCard
          label="در انتظار ارزیابی"
          value={stats?.pending_evaluation ?? 0}
          tone="amber"
          onClick={() => handleStageChange("lead")}
          active={stageFilter === "lead"}
        />
        <StatCard
          label="فانل ۲-۱"
          value={stats?.funnel_2_1 ?? 0}
          tone="blue"
          onClick={() => handleStageChange("funnel_2_1")}
          active={stageFilter === "funnel_2_1"}
        />
        <StatCard
          label="فانل ۲-۲"
          value={stats?.funnel_2_2 ?? 0}
          tone="blue"
          onClick={() => handleStageChange("funnel_2_2")}
          active={stageFilter === "funnel_2_2"}
        />
      </div>

      <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <DataTableSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="جست‌وجوی لیدها..."
          />
        </div>
        <Button
          type="button"
          variant={mineOnly ? "primary" : "outline"}
          size="sm"
          onClick={() => setMineOnly((value) => !value)}
        >
          فقط خودم
        </Button>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : leads.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          کاری در کارتابل نیست.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="space-y-4 rounded-xl border border-gray-200 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {lead.full_name ?? `لید #${lead.id}`}
                  </p>
                  <p className="text-xs text-gray-500">
                    {lead.organization_name ?? "—"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {lead.stage === "lead" ? (
                    <Badge tone="amber">در انتظار ارزیابی</Badge>
                  ) : (
                    <LeadStageBadge stage={lead.stage} />
                  )}
                  <LeadSlaCountdown
                    deadline={lead.sla_deadline}
                    releasedReason={lead.sla_released_reason}
                    slaMinutes={lead.sla_minutes}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>درصد تکمیل</span>
                  <span>{lead.completion_percent ?? 0}%</span>
                </div>
                <Progress value={lead.completion_percent ?? 0} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                <span>مسئول: {lead.admin?.full_name ?? "بدون مسئول"}</span>
              </div>

              <div className="flex justify-end gap-2">
                {hasUnresolvedDiscrepancy(lead) ? (
                  <DiscrepancyReviewButton lead={lead} />
                ) : (
                  <>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                      onClick={() => setDetailLeadId(lead.id)}
                    >
                      جزئیات
                    </button>
                    {lead.can_manage !== false && (
                      <LinkButton
                        href={`/dashboard/marketing/leads/${lead.id}/funnel`}
                        variant="primary"
                        size="sm"
                      >
                        {lead.next_action?.label ?? "ادامه"}
                      </LinkButton>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <CartableLeadDetailDrawer
        leadId={detailLeadId}
        open={detailLeadId !== null}
        onClose={() => setDetailLeadId(null)}
      />
    </div>
  );
}
