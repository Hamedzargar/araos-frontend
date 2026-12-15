"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  useApprovalRequest,
  useDecideApprovalRequest,
  useRejectionReasons,
} from "../hooks/use-approval-requests";
import { ReviewStepPanel } from "./review-step-panel";
import { RejectionModal } from "./rejection-modal";

/**
 * New supplier-profile fields that are not yet part of the backend step
 * `fields` config. They are appended to the matching step panel so the whole
 * profile stays inside the collapsible boxes (no extra summary card).
 */
const EXTRA_STEP_FIELDS: Record<number, string[]> = {
  1: ["categories", "work_areas"],
  2: ["phones"],
  3: ["bank_accounts", "is_profile_completed"],
};

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

export function ApprovalRequestDetailPage({ id }: { id: number }) {
  const { data: request, isLoading } = useApprovalRequest(id);
  const { data: reasons } = useRejectionReasons("supplier");
  const decide = useDecideApprovalRequest(id);

  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [rejectOpen, setRejectOpen] = useState(false);

  const steps = request?.steps ?? [];
  const allStepFields = new Set(steps.flatMap((step) => step.fields ?? []));

  // Panel 1 is expanded by default until the user toggles any panel.
  const isExpanded = (stepId: number) =>
    expanded.has(stepId) || (expanded.size === 0 && steps[0]?.id === stepId);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!request) return null;

  const toggleExpanded = (stepId: number) => {
    const next = new Set(expanded);
    if (next.has(stepId)) {
      next.delete(stepId);
    } else {
      next.add(stepId);
    }
    setExpanded(next);
  };

  const toggleSelect = (stepId: number, checked: boolean) => {
    const next = new Set(selected);
    if (checked) {
      next.add(stepId);
    } else {
      next.delete(stepId);
    }
    setSelected(next);
  };

  const selectedSteps = steps.filter((s) => selected.has(s.id));
  const pendingSteps = steps.filter((s) => s.status === "pending");
  const canDecide = selectedSteps.length > 0 && !decide.isPending;

  const handleConfirm = () => {
    decide.mutate(
      { decisions: selectedSteps.map((s) => ({ step_id: s.id, action: "approve" as const })) },
      {
        onSuccess: () => {
          toast.success("موارد انتخابی تایید شد");
          setSelected(new Set());
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      }
    );
  };

  const handleReject = (reasonId: number, notes: string) => {
    decide.mutate(
      {
        decisions: selectedSteps.map((s) => ({
          step_id: s.id,
          action: "reject" as const,
          rejection_reason_id: reasonId,
          rejection_notes: notes || undefined,
        })),
      },
      {
        onSuccess: () => {
          toast.success("موارد انتخابی رد شد");
          setSelected(new Set());
          setRejectOpen(false);
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="تایید تامین‌کنندگان"
        description="مشاهده و مدیریت اطلاعات، اسناد، کالاهای متصل و سوابق همکاری تامین‌کننده."
      >
        <span dir="ltr" className="text-xs text-gray-400">
          {request.request_code}
        </span>
        <Link
          href="/dashboard/approval-requests"
          className="inline-flex items-center gap-1 text-sm font-semibold text-main-600 hover:underline"
        >
          <ChevronRight className="h-4 w-4" />
          بازگشت به فهرست
        </Link>
      </PageHeader>

      <div className="space-y-3">
        {steps.map((step) => {
          const extraFields = (EXTRA_STEP_FIELDS[step.step_order] ?? []).filter(
            (field) => !allStepFields.has(field)
          );
          return (
            <ReviewStepPanel
              key={step.id}
              step={step}
              approvable={request.approvable ?? null}
              extraFields={extraFields}
              expanded={isExpanded(step.id)}
              onToggle={() => toggleExpanded(step.id)}
              selected={selected.has(step.id)}
              onSelect={(checked) => toggleSelect(step.id, checked)}
            />
          );
        })}
      </div>

      {pendingSteps.length === 0 && (
        <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
          این درخواست قبلاً تصمیم شده است و مراحلی در انتظار باقی نمانده است.
        </p>
      )}

      <div className="flex items-center justify-end gap-3">
        <Button
          variant="ghost"
          className="border border-zinc-900 bg-white text-zinc-900"
          disabled={!canDecide}
          onClick={() => setRejectOpen(true)}
        >
          رد موارد انتخابی
        </Button>
        <Button variant="default" disabled={!canDecide} onClick={handleConfirm}>
          تایید موارد انتخابی
        </Button>
      </div>

      <RejectionModal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        reasons={reasons ?? []}
        onSubmit={handleReject}
        isLoading={decide.isPending}
      />
    </div>
  );
}