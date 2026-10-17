"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Info, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { LeadInfoSection } from "@/features/leads/components/lead-info-section";
import {
  useLead,
  useLeadNotes,
  useLeadRejectionReasons,
} from "@/features/leads/hooks/use-leads";
import { leadService } from "@/features/leads/services/lead.service";
import { LEAD_POOLS } from "@/lib/enums";
import { useInputRequestMutations } from "../hooks/use-input-requests";

/** Qualification page for a lead in the evaluation queue (input-requests). */
export function InputRequestQualificationPage({ leadId }: { leadId: number }) {
  const router = useRouter();
  const { data: lead, isLoading } = useLead(leadId);
  const { approveInputRequest, rejectInputRequest } = useInputRequestMutations();
  const { data: reasons } = useLeadRejectionReasons();
  const { data: notes } = useLeadNotes(leadId);
  const [pool, setPool] = useState("");
  const [assessmentNotes, setAssessmentNotes] = useState("");
  const [rejectOpen, setRejectOpen] = useState(false);

  const initialNote = notes?.find((note) => note.lead_stage === "lead");

  const onApprove = async () => {
    if (!pool) return;
    const note = assessmentNotes.trim();
    if (note) {
      await leadService
        .createNote(leadId, { body: note })
        .catch(() => undefined);
    }
    approveInputRequest.mutate(
      { id: leadId, pool },
      {
        onSuccess: () => {
          toast.success("لید با موفقیت ارزیابی شد و در استخر پایه قرار گرفت");
          router.push("/dashboard/marketing/input-requests");
        },
        onError: () => toast.error("خطا در تایید لید"),
      }
    );
  };

  const onReject = (reasonId: number, notes: string) => {
    rejectInputRequest.mutate(
      {
        id: leadId,
        payload: {
          rejection_reason_id: reasonId,
          rejection_notes: notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("لید رد شد");
          setRejectOpen(false);
          router.push("/dashboard/marketing/input-requests");
        },
        onError: () => toast.error("خطا در رد لید"),
      }
    );
  };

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
      {initialNote && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div>
            <p className="text-sm font-semibold text-amber-800">یادداشت اولیه</p>
            <p className="mt-1 text-sm text-amber-700">{initialNote.body}</p>
          </div>
        </div>
      )}

      <PageHeader
        title="ارزیابی لید"
        description="ارزیابی لیدهای وارد شده در سیستم"
      />

      <LeadInfoSection lead={lead} />

      <SectionCard title="تخصیص لید *">
        <Select
          instanceId="lead-pool"
          placeholder="انتخاب گروه..."
          options={[...LEAD_POOLS]}
          value={LEAD_POOLS.find((o) => o.value === pool) ?? null}
          onChange={(opt) => setPool(opt?.value ?? "")}
        />
      </SectionCard>

      <SectionCard title="توضیحات ارزیابی">
        <Textarea
          rows={4}
          placeholder="توضیحات تکمیلی ارزیابی لید"
          value={assessmentNotes}
          onChange={(e) => setAssessmentNotes(e.target.value)}
        />
      </SectionCard>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          className="border border-gray-300"
          onClick={() => setRejectOpen(true)}
        >
          رد لید
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={onApprove}
          disabled={!pool || approveInputRequest.isPending}
        >
          {approveInputRequest.isPending ? "در حال تایید..." : "تایید لید"}
        </Button>
      </div>

      <RejectionModal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="رد لید"
        reasons={reasons ?? []}
        onSubmit={onReject}
        isLoading={rejectInputRequest.isPending}
      />
    </div>
  );
}
