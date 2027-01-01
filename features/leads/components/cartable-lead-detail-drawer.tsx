"use client";

import { Loader2 } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Field } from "@/components/ui/field";
import { SectionCard } from "@/components/ui/section-card";
import {
  CONNECTION_TYPES,
  INTERACTION_TYPES,
  LEAD_TYPES,
  ORDER_SIZES,
  PURCHASE_INTENTS,
  enumLabel,
} from "@/lib/enums";
import { useLead } from "../hooks/use-leads";
import { DiscrepancyReviewCard } from "./discrepancy-review-card";
import { LeadInfoSection } from "./lead-info-section";
import { LeadSlaCountdown } from "./lead-sla-countdown";
import { PendingAssignmentBadge } from "./lead-status-badge";

interface CartableLeadDetailDrawerProps {
  leadId: number | null;
  open: boolean;
  onClose: () => void;
}

/** Side panel with a lead's details, opened from the marketing cartable. */
export function CartableLeadDetailDrawer({
  leadId,
  open,
  onClose,
}: CartableLeadDetailDrawerProps) {
  const { data: lead, isLoading } = useLead(leadId ?? 0);

  return (
    <Drawer open={open} onClose={onClose} title="جزئیات لید" size="lg" side="end">
      {isLoading || !lead ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : (
        <div className="space-y-4">
          {lead.is_pending_assignment && (
            <div>
              <PendingAssignmentBadge />
            </div>
          )}
          {/* sady: شمارش معکوس مهلت SLA یا تگ منقضی شده + استخر سرد */}
          <LeadSlaCountdown
            deadline={lead.sla_deadline}
            releasedReason={lead.sla_released_reason}
            slaMinutes={lead.sla_minutes}
          />
          <DiscrepancyReviewCard lead={lead} />
          <LeadInfoSection lead={lead} />

          <SectionCard title="ارزیابی و نیاز">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="اندازه سفارش"
                value={
                  lead.order_size_label ?? enumLabel(ORDER_SIZES, lead.order_size)
                }
              />
              <Field
                label="بودجه کل"
                value={
                  lead.total_budget != null
                    ? Number(lead.total_budget).toLocaleString()
                    : undefined
                }
              />
              <Field label="حجم خرید" value={lead.purchase_volume} />
              <Field
                label="قصد خرید"
                value={
                  lead.purchase_intent_label ??
                  enumLabel(PURCHASE_INTENTS, lead.purchase_intent)
                }
              />
              <Field label="امتیاز" value={lead.score} />
            </div>
          </SectionCard>

          <SectionCard title="ارتباط">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="نوع لید"
                value={
                  lead.lead_type_label ?? enumLabel(LEAD_TYPES, lead.lead_type)
                }
              />
              <Field
                label="نوع تعامل"
                value={
                  lead.interaction_type_label ??
                  enumLabel(INTERACTION_TYPES, lead.interaction_type)
                }
              />
              <Field
                label="نوع ارتباط"
                value={
                  lead.connection_type_label ??
                  enumLabel(CONNECTION_TYPES, lead.connection_type)
                }
              />
              <Field label="آدرس حضوری" value={lead.customer_site_address} />
              <Field label="شناسه لید" value={lead.id} />
            </div>
          </SectionCard>
        </div>
      )}
    </Drawer>
  );
}
