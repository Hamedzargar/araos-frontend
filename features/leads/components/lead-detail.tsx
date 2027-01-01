"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, PackageSearch } from "lucide-react";
import { toast } from "react-toastify";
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
import { useLead, useCustomerAssignments, useLeadMutations } from "../hooks/use-leads";
import { LeadAssignmentControl } from "./lead-assignment-control";
import { ColdLeadActionModal } from "./cold-lead-action-modal";
import { LeadItemsViewModal } from "./lead-items-view-modal";
import { PreviousLeadsCard } from "./previous-leads-card";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/utils";
import { LeadInfoSection } from "./lead-info-section";
import { LeadPoolBadge, LeadStageBadge, PendingAssignmentBadge } from "./lead-status-badge";
import { LeadNotesTimeline } from "./lead-notes-timeline";
import { LeadSlaCountdown } from "./lead-sla-countdown";
import { DiscrepancyReviewCard } from "./discrepancy-review-card";

const ASSIGNMENT_ROLE_LABELS: Record<string, string> = {
  prospector: "مارکتینگ",
  negotiator: "فروش",
  team_lead: "تیم لید مارکتینگ",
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
  // sady: اقدامات لید سرد/مرگ در صفحه جزییات
  const [coldActionOpen, setColdActionOpen] = useState(false);
  // sady: مودال مشاهده اقلام انتخاب‌شده
  const [itemsOpen, setItemsOpen] = useState(false);
  const { returnToColdPool } = useLeadMutations();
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
  // sady: پاسخ‌های advance از قبل SLA و assignments را دارند؛ اولویت با فیلدهای خود لید
  const leadHasSla =
    lead.sla_deadline != null ||
    lead.sla_minutes != null ||
    lead.sla_released_reason != null;
  const countdownSla = leadHasSla
    ? {
        deadline: lead.sla_deadline,
        released_reason: lead.sla_released_reason,
        sla_minutes: lead.sla_minutes,
      }
    : countdownAssignment;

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
    if (
      nextAction.key === "create_pre_invoice" ||
      nextAction.key === "view_pre_invoice"
    ) {
      return (
        <Link
          href={
            lead.stage === "funnel_5"
              ? "/dashboard/invoices"
              : "/dashboard/pre-invoices"
          }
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
        {lead.stage === "cold_pool" && lead.can_manage !== false && (
          // sady: دکمه تعیین تکلیف لید سرد در سمت چپ هدر، روبه‌روی عنوان
          <Button
            type="button"
            variant="primary"
            size="default"
            className="px-5"
            onClick={() => setColdActionOpen(true)}
          >
            تعیین تکلیف لید سرد
          </Button>
        )}
        {lead.stage === "death_pool" && lead.can_return_to_cold === true && (
          <Button
            type="button"
            variant="outline"
            size="default"
            className="px-5"
            onClick={() =>
              returnToColdPool.mutate(lead.id, {
                onSuccess: () => toast.success("لید به استخر سرد بازگشت"),
                onError: (error) =>
                  toast.error(
                    getApiErrorMessage(error, "خطا در بازگشت به استخر سرد")
                  ),
              })
            }
            disabled={returnToColdPool.isPending}
          >
            بازگشت به استخر سرد
          </Button>
        )}
        {renderPrimaryAction()}
      </PageHeader>

      <DiscrepancyReviewCard lead={lead} />

      {/* sady: کارت لید های گذشته با لینک باز کردن جزییات کامل */}
      <PreviousLeadsCard lead={lead} />

      <div className="flex flex-wrap items-center gap-2">
        <LeadStageBadge stage={lead.stage} />
        <LeadPoolBadge pool={lead.pool} />
        {lead.is_pending_assignment && <PendingAssignmentBadge />}
        {lead.information_discrepancy && (
          <Badge
            tone={
              lead.information_discrepancy_status === "confirmed"
                ? "red"
                : "amber"
            }
          >
            {lead.information_discrepancy_status === "confirmed"
              ? "مغایرت تأیید شد"
              : "مغایرت"}
          </Badge>
        )}
        {lead.death_pool_permanent && <Badge tone="red">غیر قابل بازگشت</Badge>}
      </div>

      <ColdLeadActionModal
        lead={lead}
        open={coldActionOpen}
        onClose={() => setColdActionOpen(false)}
      />

      <LeadInfoSection lead={lead} showScore />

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
      <LeadItemsViewModal
        leadId={leadId}
        open={itemsOpen}
        onClose={() => setItemsOpen(false)}
      />

      <SectionCard title="علاقه‌مندی‌ها و استعلام">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-600">
            مدیریت علاقه‌مندی‌ها و استعلام کالاها/محصولات درخواستی در مرحله Funnel 3.
          </p>
          <Button
            type="button"
            variant="outline"
            className="shrink-0 border-main-600 text-main-600 hover:bg-main-50"
            onClick={() => setItemsOpen(true)}
          >
            <PackageSearch className="h-4 w-4" />
            مشاهده علاقه‌مندی‌ها و استعلام
          </Button>
        </div>
      </SectionCard>

      {/* sady: کارت تخصیص کاربر؛ برای لیدهای استخر سرد فروش هاید می‌شود */}
      {!(lead.stage === "cold_pool" && lead.cold_pool_source === "sales") && (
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
              {countdownSla && (
                <LeadSlaCountdown
                  deadline={countdownSla.deadline}
                  releasedReason={countdownSla.released_reason}
                  slaMinutes={countdownSla.sla_minutes}
                />
              )}
            </div>
            <LeadAssignmentControl lead={lead} />
          </div>
        </SectionCard>
      )}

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
