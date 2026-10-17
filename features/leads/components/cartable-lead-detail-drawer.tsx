"use client";

import { Loader2 } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Field } from "@/components/ui/field";
import { SectionCard } from "@/components/ui/section-card";
import {
  INTERACTION_TYPES,
  ORDER_SIZES,
  PURCHASE_INTENTS,
  enumLabel,
} from "@/lib/enums";
import { useLead } from "../hooks/use-leads";
import { LeadInfoSection } from "./lead-info-section";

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
          <LeadInfoSection lead={lead} />

          <SectionCard title="ارزیابی و نیاز">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="اندازه سفارش"
                value={enumLabel(ORDER_SIZES, lead.order_size)}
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
                value={enumLabel(PURCHASE_INTENTS, lead.purchase_intent)}
              />
              <Field label="هدف لید" value={lead.lead_goal} />
              <Field label="مناسبت" value={lead.occasion} />
              <Field label="امتیاز" value={lead.score} />
            </div>
          </SectionCard>

          <SectionCard title="تعامل">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="نوع تعامل ترجیحی"
                value={enumLabel(
                  INTERACTION_TYPES,
                  lead.preferred_interaction_type
                )}
              />
              <Field label="وضعیت تعامل" value={lead.interaction_status} />
              <Field label="آدرس حضوری" value={lead.customer_site_address} />
              <Field label="کد پیش‌فاکتور" value={lead.pre_invoice_code} />
            </div>
          </SectionCard>
        </div>
      )}
    </Drawer>
  );
}
