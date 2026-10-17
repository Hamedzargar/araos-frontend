"use client";

import Link from "next/link";
import { ClipboardCheck, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import {
  INTERACTION_TYPES,
  ORDER_SIZES,
  PURCHASE_INTENTS,
  enumLabel,
} from "@/lib/enums";
import { useLead, useLeadMutations } from "../hooks/use-leads";
import { LeadInfoSection } from "./lead-info-section";
import { LeadPoolBadge, LeadStageBadge } from "./lead-status-badge";
import { LeadNotesTimeline } from "./lead-notes-timeline";

export function LeadDetail({ leadId }: { leadId: number }) {
  const { data: lead, isLoading } = useLead(leadId);
  const { returnLeadToPool, invoiceLead } = useLeadMutations();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!lead) return null;

  const stage = lead.stage ?? "";
  const canReturnToPool = stage === "assigned_to_admin";
  const canInvoice = [
    "reached_to_sale",
    "showroom_meeting",
    "sale_manager",
  ].includes(stage);

  const handleReturnToPool = () => {
    returnLeadToPool.mutate(leadId, {
      onSuccess: () => toast.success("لید به استخر بازگردانده شد"),
      onError: () => toast.error("خطا در بازگردانی لید"),
    });
  };

  const handleInvoice = () => {
    invoiceLead.mutate(leadId, {
      onSuccess: () => toast.success("فاکتور صادر شد"),
      onError: () => toast.error("خطا در صدور فاکتور"),
    });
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
        {canInvoice && (
          <Button
            variant="primary"
            onClick={handleInvoice}
            disabled={invoiceLead.isPending}
          >
            صدور فاکتور
          </Button>
        )}
        <Link
          href={`/dashboard/marketing/leads/${leadId}/assessment`}
          className="inline-flex items-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
        >
          <ClipboardCheck className="h-4 w-4" />
          ارزیابی لید
        </Link>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2">
        <LeadStageBadge stage={lead.stage} />
        <LeadPoolBadge pool={lead.pool} />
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
        <SectionCard title="باندل‌های درخواستی">
          <div className="space-y-2">
            {lead.bundles.map((bundle, i) => (
              <div
                key={bundle.id ?? i}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2 text-sm"
              >
                <span className="font-medium text-gray-900">
                  {bundle.bundle?.name ?? `باندل #${bundle.bundle_id}`}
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

      <SectionCard title="یادداشت‌ها">
        <LeadNotesTimeline leadId={leadId} />
      </SectionCard>
    </div>
  );
}
