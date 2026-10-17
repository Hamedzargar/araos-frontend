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
import { SlaTimer } from "@/components/ui/sla-timer";
import { StatCard } from "@/components/ui/stat-card";
import { useLeadMutations, useMyLeads } from "../hooks/use-leads";
import type { Lead, LeadQueryParams } from "../types";
import { CartableLeadDetailDrawer } from "./cartable-lead-detail-drawer";

const MILESTONES: {
  key: keyof NonNullable<Lead["milestones"]>;
  label: string;
}[] = [
  { key: "order_size", label: "اندازه سفارش" },
  { key: "purchase_intent", label: "قصد خرید" },
  { key: "meeting", label: "ملاقات با مشتری" },
  { key: "sales_approval", label: "تایید از سمت فروش" },
];

export function MarketingCartable() {
  const {
    page,
    perPage,
    sortBy,
    sortDir,
    searchQuery,
    searchTerm,
    setSearchTerm,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useMyLeads({
    page,
    per_page: perPage,
    sort_by: sortBy as LeadQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
  });
  const { requestLead } = useLeadMutations();
  const [detailLeadId, setDetailLeadId] = useState<number | null>(null);

  const handleRequest = () => {
    requestLead.mutate(undefined, {
      onSuccess: () => toast.success("لید جدید به شما تخصیص یافت"),
      onError: () => toast.error("لیدی در استخر پایه موجود نیست"),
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
  const slaCrisis = leads.filter((lead) => (lead.sla_minutes ?? 0) <= 15).length;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="کارتابل کارشناس مارکتینگ"
        description="پیگیری و تکمیل اطلاعات لیدهای در جریان"
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <StatCard label="کارهای باز" value={total} />
        <StatCard label="بحران SLA" value={slaCrisis} tone="red" />
        <StatCard label="میانگین تکمیل" value={`${avgCompletion}%`} tone="blue" />
        <StatCard label="تماس ثبت شده" value={0} tone="green" />
      </div>

      <ActionBox
        title="دریافت لید به‌صورت دستی"
        description="با کلیک روی این دکمه یک لید به‌صورت تصادفی شما اختصاص داده می‌شود."
        actionLabel="درخواست لید"
        onAction={handleRequest}
        isPending={requestLead.isPending}
      />

      <div className="border-b border-gray-200 pb-4">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی لیدها..."
        />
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
                <SlaTimer minutes={lead.sla_minutes ?? 0} />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>درصد تکمیل</span>
                  <span>{lead.completion_percent ?? 0}%</span>
                </div>
                <Progress value={lead.completion_percent ?? 0} />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {MILESTONES.map((milestone) => (
                  <label
                    key={milestone.key}
                    className="flex items-center gap-2 text-xs text-gray-600"
                  >
                    <input
                      type="checkbox"
                      checked={!!lead.milestones?.[milestone.key]}
                      readOnly
                      className="h-4 w-4 rounded border-gray-300 text-main-600"
                    />
                    {milestone.label}
                  </label>
                ))}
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
                <LinkButton
                  href={`/dashboard/marketing/leads/${lead.id}/funnel`}
                  variant="primary"
                  size="sm"
                >
                  تکمیل اطلاعات
                </LinkButton>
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
