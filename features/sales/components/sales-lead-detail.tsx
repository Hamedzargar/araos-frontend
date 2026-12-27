"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { CopyButton } from "@/components/ui/copy-button";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import {
  CONNECTION_TYPES,
  ORDER_SIZES,
  PURCHASE_INTENTS,
  enumLabel,
} from "@/lib/enums";
import { useLead } from "@/features/leads/hooks/use-leads";
import { LeadInfoSection } from "@/features/leads/components/lead-info-section";
import {
  LeadPoolBadge,
  LeadStageBadge,
} from "@/features/leads/components/lead-status-badge";
import { LeadSlaCountdown } from "@/features/leads/components/lead-sla-countdown";

/** Read-only full lead view for the sales workflow (no edit actions). */
export function SalesLeadDetail({ leadId }: { leadId: number }) {
  const { data: lead, isLoading } = useLead(leadId);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!lead) return null;

  const nextAction = lead.next_action;
  const showAction =
    lead.can_manage !== false &&
    nextAction != null &&
    nextAction.key !== "complete_shop_data";

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={lead.full_name ?? `لید #${lead.id}`}
        description={lead.organization_name ?? "جزئیات لید"}
      />

      <div className="flex flex-wrap items-center gap-2">
        <LeadStageBadge stage={lead.stage} />
        <LeadPoolBadge pool={lead.pool} />
        {/* sady: شمارش معکوس مهلت SLA یا تگ منقضی شده + استخر سرد */}
        <LeadSlaCountdown
          deadline={lead.sla_deadline}
          releasedReason={lead.sla_released_reason}
          slaMinutes={lead.sla_minutes}
        />
        {lead.lead_code && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-700">
            کد لید: {lead.lead_code}
            <CopyButton value={lead.lead_code} label="کپی کد لید" />
          </span>
        )}
      </div>

      {/* sady: دکمه تکمیل لید پایین‌تر و کمی کشیده‌تر از حالت اولیه */}
      {showAction && (
        <div>
          <Link
            href={`/dashboard/sales/leads/${leadId}/finalize`}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-8 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
          >
            {nextAction.label}
          </Link>
        </div>
      )}

      <LeadInfoSection lead={lead} />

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
    </div>
  );
}
