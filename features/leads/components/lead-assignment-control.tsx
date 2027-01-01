"use client";

import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { SALE_LEAD_STAGES } from "@/lib/enums";
import { cn, getApiErrorMessage } from "@/lib/utils";
import { useLeadMutations } from "../hooks/use-leads";
import type { Lead } from "../types";
import { LeadAssigneeSelect } from "./lead-assignee-select";

interface LeadAssignmentControlProps {
  lead: Lead;
  compact?: boolean;
}

/** Take / assign controls driven by LeadResource `can_take` / `can_assign`. */
export function LeadAssignmentControl({
  lead,
  compact = false,
}: LeadAssignmentControlProps) {
  const { takeLead, assignLead } = useLeadMutations();
  const pending = takeLead.isPending || assignLead.isPending;

  const handleTake = () => {
    takeLead.mutate(lead.id, {
      onSuccess: () => toast.success("لید به شما تخصیص یافت"),
      onError: (error) =>
        toast.error(getApiErrorMessage(error, "برداشتن لید ناموفق بود")),
    });
  };

  const handleAssign = (adminId: number | null) => {
    if (adminId == null) return;
    assignLead.mutate(
      { id: lead.id, assignedAdminId: adminId },
      {
        onSuccess: () => toast.success("مسئول لید تغییر کرد"),
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "تغییر مسئول لید ناموفق بود")),
      }
    );
  };

  const canTake = Boolean(lead.can_take) && !lead.is_pending_assignment;
  const canAssign = Boolean(lead.can_assign);

  if (!canTake && !canAssign) return null;

  const isSaleStage = SALE_LEAD_STAGES.includes(
    (lead.stage ?? "") as (typeof SALE_LEAD_STAGES)[number]
  );

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2",
        compact && "justify-center"
      )}
    >
      {/* sady: باکس انتخاب مسئول عریض‌تر شد تا نام کامل دیده شود؛ دکمه برداشتن لید سمت چپ قرار می‌گیرد */}
      {canAssign && (
        <div className="w-72 max-w-full">
          <LeadAssigneeSelect
            instanceId={`lead-assignee-${lead.id}`}
            value={lead.admin_id ?? null}
            onChange={handleAssign}
            disabled={pending}
            kind={isSaleStage ? "negotiator" : "prospector"}
          />
        </div>
      )}
      {canTake && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleTake}
          disabled={pending}
        >
          {pending ? "در حال ثبت..." : "برداشتن لید"}
        </Button>
      )}
    </div>
  );
}
