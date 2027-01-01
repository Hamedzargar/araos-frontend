"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { useDataTableParams, DataTableSearch } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { ActionBox } from "@/components/ui/action-box";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/ui/stat-card";
import { LEAD_STAGES } from "@/lib/enums";
import { useLeadMutations, useMyLeads } from "../hooks/use-leads";
import type { LeadQueryParams } from "../types";
import { CartableLeadDetailDrawer } from "./cartable-lead-detail-drawer";
import { DiscrepancyReviewButton } from "./discrepancy-review-button";
import { LeadSlaCountdown } from "./lead-sla-countdown";
import { LeadStageBadge, PendingAssignmentBadge } from "./lead-status-badge";

const FUNNEL_FILTER_STAGES = [
  "funnel_1_1",
  "funnel_2_1",
  "funnel_2_2",
] as const;

export function MarketingCartable() {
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

  // sady: فیلتر مرحله فانل (فقط مراحل بازاریابی)
  const [stageFilter, setStageFilter] = useState<string>("");

  const { data, isLoading } = useMyLeads({
    page,
    per_page: perPage,
    sort_by: sortBy as LeadQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
    exclude_stage: "lead",
    ...(stageFilter ? { stage: stageFilter } : {}),
  });

  // sady: شمارش لیدهای هر فیلتر فانل برای کارت‌های بالای کارتابل
  const { data: allCountData } = useMyLeads({
    page: 1,
    per_page: 1,
    exclude_stage: "lead",
  });
  const { data: funnel1Data } = useMyLeads({
    page: 1,
    per_page: 1,
    exclude_stage: "lead",
    stage: "funnel_1_1",
  });
  const { data: funnel2Data } = useMyLeads({
    page: 1,
    per_page: 1,
    exclude_stage: "lead",
    stage: "funnel_2_1",
  });
  const { data: funnel3Data } = useMyLeads({
    page: 1,
    per_page: 1,
    exclude_stage: "lead",
    stage: "funnel_2_2",
  });

  const stageCounts: Record<string, number | undefined> = {
    funnel_1_1: funnel1Data?.meta?.total,
    funnel_2_1: funnel2Data?.meta?.total,
    funnel_2_2: funnel3Data?.meta?.total,
  };

  const handleStageChange = (next: string) => {
    setStageFilter(next);
    if (pagination.pageIndex !== 0) {
      handlePaginationChange({ ...pagination, pageIndex: 0 });
    }
  };

  const toggleStageFilter = (stage: string) => {
    handleStageChange(stageFilter === stage ? "" : stage);
  };
  const { requestLead } = useLeadMutations();
  const [detailLeadId, setDetailLeadId] = useState<number | null>(null);

  const handleRequest = () => {
    requestLead.mutate(undefined, {
      onSuccess: () => toast.success("لید جدید به شما تخصیص یافت"),
      onError: () => toast.error("لیدی در استخر موجود نیست"),
    });
  };

  const leads = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const avgCompletion = leads.length
    ? Math.round(
        leads.reduce((sum, lead) => sum + (lead.completion_percent ?? 0), 0) /
          leads.length
      )
    : 0;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="کارتابل کارشناس مارکتینگ"
        description="پیگیری و تکمیل اطلاعات لیدهای در جریان"
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <StatCard label="کارهای باز" value={total} />
        <StatCard label="میانگین تکمیل" value={`${avgCompletion}%`} tone="blue" />
      </div>

      {/* sady: فیلترهای کارتی فانل‌های کارتابل */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="همه"
          value={allCountData?.meta?.total ?? 0}
          onClick={() => handleStageChange("")}
          active={!stageFilter}
        />
        {FUNNEL_FILTER_STAGES.map((stage) => {
          const label =
            LEAD_STAGES.find((option) => option.value === stage)?.label ?? stage;
          return (
            <StatCard
              key={stage}
              label={label}
              value={stageCounts[stage] ?? 0}
              tone="blue"
              onClick={() => toggleStageFilter(stage)}
              active={stageFilter === stage}
            />
          );
        })}
      </div>

      <ActionBox
        title="دریافت لید به‌صورت دستی"
        description="با کلیک روی این دکمه یک لید به‌صورت تصادفی شما اختصاص داده می‌شود."
        actionLabel="درخواست لید"
        onAction={handleRequest}
        isPending={requestLead.isPending}
      />

      <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <DataTableSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="جست‌وجوی لیدها..."
          />
        </div>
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
                {/* sady: شمارش معکوس کنار بج فانل در همان ردیف */}
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {lead.is_pending_assignment && <PendingAssignmentBadge />}
                  <LeadStageBadge stage={lead.stage} />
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
                <Button
                  variant="ghost"
                  size="sm"
                  className="border border-gray-300"
                  onClick={() => setDetailLeadId(lead.id)}
                >
                  جزئیات
                </Button>
                {lead.can_manage !== false && (
                  <LinkButton
                    href={`/dashboard/marketing/leads/${lead.id}/funnel`}
                    variant="primary"
                    size="sm"
                  >
                    {lead.next_action?.label ?? "تکمیل اطلاعات"}
                  </LinkButton>
                )}
                {lead.can_review_discrepancy && (
                  <DiscrepancyReviewButton lead={lead} />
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
