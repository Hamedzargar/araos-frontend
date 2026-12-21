"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import {
  canManageSupply,
  canViewApprovalRequests,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { AssignedAdminSelect } from "@/features/suppliers/components/assigned-admin-select";
import type { Supplier } from "@/features/suppliers/types/supplier.types";
import { getApiFieldErrors } from "@/lib/api-error";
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
  1: ["categories", "work_areas", "is_printed_only", "assigned_admin"],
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
  const { data: permissions } = usePermissions();
  const canView = canViewApprovalRequests(permissions);
  const canDecideByRole = canManageSupply(permissions);

  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [rejectOpen, setRejectOpen] = useState(false);
  const [assignedAdminId, setAssignedAdminId] = useState<number | null>(null);
  const [assignedAdminError, setAssignedAdminError] = useState<string | null>(
    null
  );
  const [prevRequestId, setPrevRequestId] = useState<number | null>(null);

  const supplier = (request?.approvable ?? null) as Supplier | null;
  if (request && request.id !== prevRequestId) {
    setPrevRequestId(request.id);
    setAssignedAdminId(supplier?.assigned_admin_id ?? null);
  }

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

  if (!canView) {
    return (
      <div className="w-full space-y-6">
        <PageHeader title="تایید تامین‌کنندگان" />
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          شما مجاز به مشاهده درخواست‌های تأیید نیستید.
        </p>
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
  const needsAssignedAdmin = !supplier?.assigned_admin_id;
  const canDecide =
    canDecideByRole && selectedSteps.length > 0 && !decide.isPending;

  const handleDecideError = (error: unknown) => {
    const fieldErrors = getApiFieldErrors(error);
    if (fieldErrors.assigned_admin_id) {
      setAssignedAdminError(fieldErrors.assigned_admin_id);
      toast.error(fieldErrors.assigned_admin_id);
      return;
    }
    toast.error(getErrorMessage(error));
  };

  const handleConfirm = () => {
    if (needsAssignedAdmin && !assignedAdminId) {
      setAssignedAdminError("انتخاب کارشناس تأمین الزامی است");
      toast.error("انتخاب کارشناس تأمین الزامی است");
      return;
    }
    decide.mutate(
      {
        decisions: selectedSteps.map((s) => ({
          step_id: s.id,
          action: "approve" as const,
        })),
        assigned_admin_id: assignedAdminId ?? undefined,
      },
      {
        onSuccess: () => {
          toast.success("موارد انتخابی تایید شد");
          setSelected(new Set());
          setAssignedAdminError(null);
        },
        onError: handleDecideError,
      }
    );
  };

  const handleReject = (reasonId: number, notes: string) => {
    if (needsAssignedAdmin && !assignedAdminId) {
      setAssignedAdminError("انتخاب کارشناس تأمین الزامی است");
      toast.error("انتخاب کارشناس تأمین الزامی است");
      return;
    }
    decide.mutate(
      {
        decisions: selectedSteps.map((s) => ({
          step_id: s.id,
          action: "reject" as const,
          rejection_reason_id: reasonId,
          rejection_notes: notes || undefined,
        })),
        assigned_admin_id: assignedAdminId ?? undefined,
      },
      {
        onSuccess: () => {
          toast.success("موارد انتخابی رد شد");
          setSelected(new Set());
          setRejectOpen(false);
          setAssignedAdminError(null);
        },
        onError: handleDecideError,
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

      {pendingSteps.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <FormField
            label="کارشناس تأمین"
            hint={
              needsAssignedAdmin ? (
                <span className="text-xs text-amber-600">
                  برای تصمیم‌گیری، تعیین کارشناس تأمین الزامی است.
                </span>
              ) : undefined
            }
            error={assignedAdminError ?? undefined}
          >
            <AssignedAdminSelect
              instanceId="approval-assigned-admin"
              value={assignedAdminId}
              onChange={(next) => {
                setAssignedAdminId(next);
                setAssignedAdminError(null);
              }}
              isPrintedOnly={Boolean(supplier?.is_printed_only)}
              disabled={!canDecideByRole}
            />
          </FormField>
        </div>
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