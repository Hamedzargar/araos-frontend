"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import { getApiErrorMessage } from "@/lib/api-error";
import { isSlaDeadlinePassed } from "@/lib/utils";
import {
  CONNECTION_TYPES,
  ORDER_SIZES,
  PURCHASE_INTENTS,
  enumLabel,
} from "@/lib/enums";
import { useLead } from "@/features/leads/hooks/use-leads";
import { LeadInfoSection } from "@/features/leads/components/lead-info-section";
import { DiscrepancyReviewCard } from "@/features/leads/components/discrepancy-review-card";
import { hasUnresolvedDiscrepancy } from "@/features/leads/lib/discrepancy";
import {
  LeadPoolBadge,
  LeadStageBadge,
} from "@/features/leads/components/lead-status-badge";
import { LeadSlaCountdown } from "@/features/leads/components/lead-sla-countdown";
import { useSalesLeadMutations } from "../hooks/use-sales";
import { SendToColdModal } from "./send-to-cold-modal";

/** Read-only full lead view for the sales workflow (no edit actions). */
export function SalesLeadDetail({ leadId }: { leadId: number }) {
  const router = useRouter();
  const { data: lead, isLoading } = useLead(leadId);
  const { rejectLead } = useSalesLeadMutations();
  const [coldOpen, setColdOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!lead) return null;

  const discrepancyLocked = hasUnresolvedDiscrepancy(lead);
  const nextAction = lead.next_action;
  const isFunnel3 = lead.stage === "funnel_3";
  const hasCompletedMeeting = lead.has_completed_meeting === true;
  // sady: فست‌ترک مرحله «حضور یافت» ندارد و مستقیم وارد Funnel 3 می‌شود
  const funnel3Ready =
    hasCompletedMeeting || lead.connection_type === "fast_track";
  // sady: در Funnel 3 ویرایش اطلاعات فقط بعد از انجام جلسه (یا برای فست‌ترک) فعال است
  const canEditFunnel =
    isFunnel3 &&
    funnel3Ready &&
    lead.can_manage !== false &&
    !discrepancyLocked;
  const showAction =
    lead.can_manage !== false &&
    !discrepancyLocked &&
    !isFunnel3 &&
    nextAction != null &&
    nextAction.key !== "complete_shop_data" &&
    // sady: دکمه «مشاهده» برای لیدهای فاکتور شده نمایش داده نشود
    nextAction.key !== "view" &&
    // sady: دکمه «کپی کد پیش‌فاکتور» هاید شد
    nextAction.key !== "copy_lead_code";
  const isExpired =
    lead.sla_expired === true ||
    lead.sla_released_reason === "sla" ||
    isSlaDeadlinePassed(lead.sla_deadline);
  const isCancelled = lead.stage === "cancelled";
  const isColdCandidate = isExpired || isCancelled;
  // sady: لغو و ارسال به استخر سرد فقط در Funnel 3 بعد از انجام جلسه (یا فست‌ترک) یا برای لید لغو‌شده
  const canSendToCold =
    !discrepancyLocked &&
    (isCancelled || (isFunnel3 && funnel3Ready));

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={lead.full_name ?? `لید #${lead.id}`}
        description={lead.organization_name ?? "جزئیات لید"}
      />

      <DiscrepancyReviewCard lead={lead} />

      <div className="flex flex-wrap items-center gap-2">
        <LeadStageBadge stage={lead.stage} />
        <LeadPoolBadge pool={lead.pool} />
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
        {/* sady: شمارش معکوس مهلت SLA یا تگ منقضی شده + استخر سرد */}
        <LeadSlaCountdown
          deadline={lead.sla_deadline}
          releasedReason={lead.sla_released_reason}
          slaMinutes={lead.sla_minutes}
        />
        {isColdCandidate && <Badge tone="blue">کولد</Badge>}
      </div>

      {/* sady: دکمه ویرایش اطلاعات در Funnel 3 */}
      {canEditFunnel && (
        <div className="flex justify-end">
          <Link
            href={`/dashboard/sales/leads/${leadId}/finalize`}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-8 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
          >
            ویرایش اطلاعات
          </Link>
        </div>
      )}

      {/* sady: دکمه تکمیل لید پایین‌تر و کمی کشیده‌تر از حالت اولیه */}
      {showAction && (
        // sady: دکمه اکشن به سمت چپ منتقل شد
        <div className="flex justify-end">
          <Link
            href={
              nextAction.key === "view_pre_invoice"
                ? lead.stage === "funnel_5"
                  ? "/dashboard/invoices"
                  : "/dashboard/pre-invoices"
                : `/dashboard/sales/leads/${leadId}/finalize`
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-8 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
          >
            {nextAction.label}
          </Link>
        </div>
      )}

      <LeadInfoSection lead={lead} showScore />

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
      </SectionCard>

      <SectionCard title="ارتباط">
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
      </SectionCard>

      {(lead.rejection_reason_title || lead.rejection_notes) && (
        <SectionCard title="دلیل رد">
          <InfoRow label="دلیل" value={lead.rejection_reason_title} />
          <InfoRow label="توضیحات" value={lead.rejection_notes} />
        </SectionCard>
      )}

      {canSendToCold && (
        <div className="flex justify-end border-t border-gray-200 pt-4">
          <Button
            type="button"
            variant="outline"
            className="border-red-200 text-red-600"
            onClick={() => setColdOpen(true)}
          >
            لغو و ارسال به استخر سرد
          </Button>
        </div>
      )}

      <SendToColdModal
        open={coldOpen}
        onClose={() => setColdOpen(false)}
        description={lead.full_name ?? undefined}
        isLoading={rejectLead.isPending}
        onSubmit={(payload) =>
          rejectLead.mutate(
            { leadId, payload },
            {
              onSuccess: () => {
                toast.success("لید به استخر سرد منتقل شد");
                setColdOpen(false);
                router.push("/dashboard/sales/meetings");
              },
              onError: (error) =>
                toast.error(
                  getApiErrorMessage(error, "خطا در ارسال به استخر سرد")
                ),
            }
          )
        }
      />
    </div>
  );
}
