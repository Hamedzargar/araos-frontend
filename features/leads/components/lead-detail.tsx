"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, PackageSearch } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import {
  CONNECTION_TYPES,
  ORDER_SIZES,
  PURCHASE_INTENTS,
  enumLabel,
} from "@/lib/enums";
import { useLead, useCustomerAssignments } from "../hooks/use-leads";
import { LeadAssignmentControl } from "./lead-assignment-control";
import { LeadInfoSection } from "./lead-info-section";
import { LeadPoolBadge, LeadStageBadge } from "./lead-status-badge";
import { LeadNotesTimeline } from "./lead-notes-timeline";
import { LeadSlaCountdown } from "./lead-sla-countdown";

const ASSIGNMENT_ROLE_LABELS: Record<string, string> = {
  prospector: "مارکتینگ",
  negotiator: "فروش",
};

// sady: ترجمه کامل مقادیر released_reason بک‌اند به برچسب مفهوم
const RELEASED_REASON_LABELS: Record<string, string> = {
  sla: "انقضای مهلت SLA",
  handoff: "تحویل به فروش",
  manual: "آزادسازی دستی",
  reassigned: "تغییر مسئول (تخصیص مجدد)",
  no_show: "عدم حضور در جلسه",
  terminal: "پایان فرایند",
};

export function LeadDetail({ leadId }: { leadId: number }) {
  const { data: lead, isLoading } = useLead(leadId);
  const { data: assignmentsData } = useCustomerAssignments(
    lead?.customer_id ?? 0,
    { per_page: 100 }
  );
  // sady: نمایش اولیه ۷ مورد آخر تاریخچه و دکمه «بیشتر» برای موارد قدیمی‌تر
  const [showAllAssignments, setShowAllAssignments] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShowAllAssignments(false);
  }, [leadId]);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!lead) return null;

  const nextAction = lead.next_action;
  // sady: مرتب‌سازی تاریخچه از جدید به قدیم
  const assignments = (assignmentsData?.data ?? [])
    .filter((a) => a.lead_id === leadId)
    .sort((a, b) => b.id - a.id);
  const visibleAssignments = showAllAssignments
    ? assignments
    : assignments.slice(0, 7);
  // sady: تخصیص فعال برای شمارش معکوس؛ در نبود آن، آخرین تخصیص منقضی‌شده با SLA
  const activeAssignment = assignments.find((a) => !a.released_at);
  const slaAssignment = assignments.find((a) => a.released_reason === "sla");
  const countdownAssignment =
    activeAssignment ??
    (lead.stage === "cold_pool" ? slaAssignment : undefined);

  const renderPrimaryAction = () => {
    if (!nextAction || lead.can_manage === false) return null;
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

      <LeadInfoSection lead={lead} />

      {(lead.rejection_reason_title || lead.rejection_notes) && (
        <SectionCard title="دلیل رد">
          <InfoRow label="دلیل" value={lead.rejection_reason_title} />
          <InfoRow label="توضیحات" value={lead.rejection_notes} />
        </SectionCard>
      )}

      {(lead.not_interested_reason_title ||
        lead.not_interested_reason?.title ||
        lead.not_interested_notes) && (
        <SectionCard title="عدم علاقه مشتری به کالا/محصولات">
          <InfoRow
            label="دلیل"
            value={
              lead.not_interested_reason_title ??
              lead.not_interested_reason?.title
            }
          />
          <InfoRow label="توضیحات" value={lead.not_interested_notes} />
        </SectionCard>
      )}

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

      {/* sady: بخش کالاها/محصولات مرتب شد و لینک مشاهده به دکمه تبدیل شد */}
      <SectionCard title="کالاها/محصولات">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-600">
            مدیریت کالاها/محصولات درخواستی در مرحله Funnel 3.
          </p>
          {lead.can_manage !== false && (
            <Link
              href={`/dashboard/marketing/leads/${leadId}/funnel`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-main-600 bg-white px-4 py-2 text-sm font-semibold text-main-600 transition hover:bg-main-50"
            >
              <PackageSearch className="h-4 w-4" />
              مشاهده کالاها/محصولات
            </Link>
          )}
        </div>
      </SectionCard>

      {/* sady: کارت مستقل تخصیص کاربر بالای تاریخچه */}
      <SectionCard title="تخصیص کاربر">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-gray-600">
              مسئول:{" "}
              <span className="font-medium text-gray-900">
                {lead.admin?.full_name ?? "بدون مسئول"}
              </span>
            </span>
            {/* sady: شمارش معکوس مهلت SLA و وضعیت انقضا */}
            {countdownAssignment && (
              <LeadSlaCountdown
                deadline={countdownAssignment.deadline}
                releasedReason={countdownAssignment.released_reason}
                slaMinutes={countdownAssignment.sla_minutes}
              />
            )}
          </div>
          <LeadAssignmentControl lead={lead} />
        </div>
      </SectionCard>

      <SectionCard title="تاریخچه تخصیص">
        {assignments.length === 0 ? (
          <p className="text-sm text-gray-500">تاریخچه‌ای ثبت نشده است.</p>
        ) : (
          // sady: تاریخچه تخصیص به صورت جدول ستونی ثابت و کاملاً راست‌چین
          <div className="overflow-x-auto">
            <div className="min-w-[720px]">
              <div className="grid grid-cols-[1.3fr_0.8fr_1fr_1fr_1fr] gap-3 border-b border-gray-100 px-3 pb-2 text-xs font-medium text-gray-500">
                <span className="text-right">مسئول</span>
                <span className="text-right">نقش</span>
                <span className="text-right">زمان تخصیص</span>
                <span className="text-right">آزادسازی / وضعیت</span>
                <span className="text-right">دلیل آزادسازی</span>
              </div>
              <div className="divide-y divide-gray-100">
                {visibleAssignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="grid grid-cols-[1.3fr_0.8fr_1fr_1fr_1fr] items-center gap-3 px-3 py-2.5 text-xs"
                  >
                    <span className="text-right font-medium text-gray-800">
                      {assignment.admin?.full_name ?? `#${assignment.admin_id}`}
                    </span>
                    <span className="text-right">
                      <Badge tone="blue">
                        {ASSIGNMENT_ROLE_LABELS[assignment.role] ?? assignment.role}
                      </Badge>
                    </span>
                    <span className="text-right text-gray-600">
                      {assignment.assigned_at ?? "—"}
                    </span>
                    <span className="text-right text-gray-600">
                      {assignment.released_at ? (
                        assignment.released_at
                      ) : (
                        <Badge tone="green">فعال</Badge>
                      )}
                    </span>
                    <span className="text-right text-gray-600">
                      {assignment.released_reason
                        ? RELEASED_REASON_LABELS[assignment.released_reason] ??
                          "نامشخص"
                        : "—"}
                    </span>
                  </div>
                ))}
              </div>
              {/* sady: دکمه «بیشتر» برای نمایش موارد قدیمی‌تر تاریخچه */}
              {assignments.length > 7 && (
                <div className="flex justify-center border-t border-gray-100 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAllAssignments((prev) => !prev)}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                  >
                    {showAllAssignments ? "نمایش کمتر" : "بیشتر"}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard title="یادداشت‌ها">
        <LeadNotesTimeline leadId={leadId} readOnly={lead.can_manage === false} />
      </SectionCard>
    </div>
  );
}
