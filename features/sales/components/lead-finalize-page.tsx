"use client";

import { LeadFunnelWizard } from "@/features/leads/components/lead-funnel-wizard";

/**
 * Sale-side funnel page. The v2 funnel is stage-driven and shared with
 * marketing, so the "finalize" route simply renders the same wizard.
 */
export function LeadFinalizePage({ leadId }: { leadId: number }) {
  return <LeadFunnelWizard leadId={leadId} mode="sales" />;
}
