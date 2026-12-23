"use client";

import Link from "next/link";
import { ClipboardCheck, Loader2, PackageSearch } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import {
  CONNECTION_TYPES,
  ORDER_SIZES,
  PURCHASE_INTENTS,
  enumLabel,
} from "@/lib/enums";
import { useLead, useLeadMutations, useCustomerAssignments } from "../hooks/use-leads";
import { LeadAssignmentControl } from "./lead-assignment-control";
import { LeadInfoSection } from "./lead-info-section";
import { LeadPoolBadge, LeadStageBadge } from "./lead-status-badge";
import { LeadNotesTimeline } from "./lead-notes-timeline";

const MARKETING_STAGES = ["lead", "funnel_1_1", "funnel_2_1", "funnel_2_2"];

const ASSIGNMENT_ROLE_LABELS: Record<string, string> = {
  prospector: "بازاریابی",
  negotiator: "فروش",
};

const RELEASED_REASON_LABELS: Record<string, string> = {
  sla: "انقضای SLA",
  handoff: "تحویل به فروش",
  manual: "دستی",
  terminal: "پایان",
};

export function LeadDetail({ leadId }: { leadId: number }) {
  const { data: lead, isLoading } = useLead(leadId);
  const { returnLeadToPool } = useLeadMutations();
  const { data: assignmentsData } = useCustomerAssignments(
    lead?.customer_id ?? 0
  );

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!lead) return null;

  const stage = lead.stage ?? "";
  const nextAction = lead.next_action;
  const canReturnToPool =
    MARKETING_STAGES.includes(stage) &&
    lead.admin_id != null &&
    lead.can_manage !== false;
  const assignments = (assignmentsData?.data ?? []).filter(
    (a) => a.lead_id === leadId
  );

  const handleReturnToPool = () => {
    returnLeadToPool.mutate(leadId, {
      onSuccess: () => toast.success("لید به استخر بازگردانده شد"),
      onError: () => toast.error("خطا در بازگردانی لید"),
    });
  };

  const renderPrimaryAction = () => {
    if (!nextAction || lead.can_manage === false) return null;
    if (nextAction.key === "evaluate") {
      const href = lead.is_second_lead
        ? "/dashboard/crm/second-leads"
        : `/dashboard/marketing/leads/${leadId}/assessment`;
      return (
        <Link
          href={href}
          className="inline-flex items-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
        >
          <ClipboardCheck className="h-4 w-4" />
          {lead.is_second_lead ? "ارزیابی در CRM" : nextAction.label}
        </Link>
      );
    }
    if (
      nextAction.key === "complete_shop_data" ||
      nextAction.key === "copy_lead_code"
    ) {
      return (
        <Link
          href={`/dashboard/marketing/leads/${leadId}/funnel`}
          className="inline-flex items-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
        >
          <PackageSearch className="h-4 w-4" />
          {nextAction.label}
        </Link>
      );
    }
    if (nextAction.key === "create_pre_invoice") {
      return (
        <Link
          href={`/dashboard/pre-invoices`}
          className="inline-flex items-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
        >
          {nextAction.label}
        </Link>
      );
    }
    return null;
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={lead.full_name ?? `لید #${lead.id}`}
        description={lead.organization_name ?? "جزئیات لید"}
      >
        {canReturnToPool && (
          <Button
            variant="ghost"
            className="border border-gray-300"
            onClick={handleReturnToPool}
            disabled={returnLeadToPool.isPending}
          >
            بازگردانی به استخر
          </Button>
        )}
        {renderPrimaryAction()}
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2">
        <LeadStageBadge stage={lead.stage} />
        <LeadPoolBadge pool={lead.pool} />
        {lead.information_discrepancy && (
          <Badge tone="amber">مغایرت</Badge>
        )}
        {lead.lead_code && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-700">
            کد لید: {lead.lead_code}
            <CopyButton value={lead.lead_code} label="کپی کد لید" />
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-gray-500">
          مسئول: {lead.admin?.full_name ?? "بدون مسئول"}
        </span>
        <LeadAssignmentControl lead={lead} />
      </div>

      <LeadInfoSection lead={lead} />

      {lead.information_discrepancy && (
        <SectionCard title="مغایرت اطلاعات">
          <p className="text-sm text-gray-700">
            {lead.information_discrepancy_notes || "مغایرت اطلاعات ثبت شده است."}
          </p>
        </SectionCard>
      )}

      <SectionCard title="ارزیابی و نیاز">
        <InfoRow
          label="اندازه سفارش"
          value={lead.order_size_label ?? enumLabel(ORDER_SIZES, lead.order_size)}
        />
        <InfoRow
          label="بودجه کل"
          value={
            lead.total_budget != null
              ? Number(lead.total_budget).toLocaleString()
              : undefined
          }
        />
        <InfoRow label="حجم خرید" value={lead.purchase_volume} />
        <InfoRow
          label="قصد خرید"
          value={
            lead.purchase_intent_label ??
            enumLabel(PURCHASE_INTENTS, lead.purchase_intent)
          }
        />
        <InfoRow label="امتیاز" value={lead.score} />
        <InfoRow label="درصد تکمیل" value={`${lead.completion_percent ?? 0}%`} />
      </SectionCard>

      <SectionCard title="ارتباط و زمان‌بندی">
        <InfoRow
          label="نوع ارتباط"
          value={
            lead.connection_type_label ??
            enumLabel(CONNECTION_TYPES, lead.connection_type)
          }
        />
        <InfoRow label="تاریخ پیشنهادی" value={lead.customer_site_suggested_date} />
        <InfoRow label="ساعت پیشنهادی" value={lead.customer_site_suggested_time} />
        <InfoRow label="آدرس حضوری" value={lead.customer_site_address} />
        <InfoRow label="اسلات شوروم" value={lead.showroom_slot_id} />
      </SectionCard>

      <SectionCard title="کالاها/محصولات">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            مدیریت کالاها/محصولات درخواستی در مرحله قیف ۳-۱.
          </p>
          {lead.can_manage !== false && (
            <Link
              href={`/dashboard/marketing/leads/${leadId}/funnel`}
              className="text-sm font-medium text-main-600 hover:underline"
            >
              مشاهده کالاها/محصولات
            </Link>
          )}
        </div>
      </SectionCard>

      <SectionCard title="تاریخچه تخصیص">
        {assignments.length === 0 ? (
          <p className="text-sm text-gray-500">تاریخچه‌ای ثبت نشده است.</p>
        ) : (
          <div className="space-y-2">
            {assignments.map((assignment) => (
              <div
                key={assignment.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs"
              >
                <span className="font-medium text-gray-800">
                  {assignment.admin?.full_name ?? `#${assignment.admin_id}`}
                </span>
                <span className="text-gray-500">
                  {ASSIGNMENT_ROLE_LABELS[assignment.role] ?? assignment.role}
                </span>
                <span className="text-gray-500">
                  تخصیص: {assignment.assigned_at ?? "—"}
                </span>
                <span className="text-gray-500">
                  {assignment.released_at
                    ? `آزادسازی: ${assignment.released_at}`
                    : "فعال"}
                </span>
                {assignment.released_reason && (
                  <span className="text-gray-500">
                    دلیل:{" "}
                    {RELEASED_REASON_LABELS[assignment.released_reason] ??
                      assignment.released_reason}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title="یادداشت‌ها">
        <LeadNotesTimeline leadId={leadId} readOnly={lead.can_manage === false} />
      </SectionCard>
    </div>
  );
}
