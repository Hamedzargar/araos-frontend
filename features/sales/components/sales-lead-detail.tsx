"use client";

import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import {
  INTERACTION_TYPES,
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

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={lead.full_name ?? `لید #${lead.id}`}
        description={lead.organization_name ?? "جزئیات لید"}
      />

      <div className="flex flex-wrap items-center gap-2">
        <LeadStageBadge stage={lead.stage} />
        <LeadPoolBadge pool={lead.pool} />
        {lead.pre_invoice_code && (
          <Badge tone="green">کد پیش‌فاکتور: {lead.pre_invoice_code}</Badge>
        )}
      </div>

      <LeadInfoSection lead={lead} />

      <SectionCard title="ارزیابی و نیاز">
        <InfoRow
          label="اندازه سفارش"
          value={enumLabel(ORDER_SIZES, lead.order_size)}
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
          value={enumLabel(PURCHASE_INTENTS, lead.purchase_intent)}
        />
        <InfoRow label="هدف لید" value={lead.lead_goal} />
        <InfoRow label="مناسبت" value={lead.occasion} />
        <InfoRow label="امتیاز" value={lead.score} />
      </SectionCard>

      <SectionCard title="تعامل">
        <InfoRow
          label="نوع تعامل ترجیحی"
          value={enumLabel(INTERACTION_TYPES, lead.preferred_interaction_type)}
        />
        <InfoRow label="وضعیت تعامل" value={lead.interaction_status} />
        <InfoRow label="آدرس حضوری" value={lead.customer_site_address} />
        <InfoRow label="کد پیش‌فاکتور" value={lead.pre_invoice_code} />
      </SectionCard>

      {lead.bundles && lead.bundles.length > 0 && (
        <SectionCard title="محصولات درخواستی">
          <div className="space-y-2">
            {lead.bundles.map((bundle, i) => (
              <div
                key={bundle.id ?? i}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2 text-sm"
              >
                <span className="font-medium text-gray-900">
                  {bundle.bundle?.name ?? `محصول #${bundle.bundle_id}`}
                </span>
                <span className="text-gray-500">
                  تعداد: {bundle.quantity}
                  {bundle.bundle_needed_date
                    ? ` · تاریخ نیاز: ${bundle.bundle_needed_date}`
                    : ""}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {(lead.rejection_reason_title || lead.rejection_notes) && (
        <SectionCard title="دلیل رد">
          <InfoRow label="دلیل" value={lead.rejection_reason_title} />
          <InfoRow label="توضیحات" value={lead.rejection_notes} />
        </SectionCard>
      )}
    </div>
  );
}
