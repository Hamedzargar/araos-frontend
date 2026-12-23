"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { SectionCard } from "@/components/ui/section-card";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import { getApiFieldErrors } from "@/lib/api-error";
import { getApiErrorMessage } from "@/lib/utils";
import { useSupplierApprovalMutations } from "../hooks/use-suppliers";
import type { Supplier } from "../types/supplier.types";
import { AssignedAdminSelect } from "./assigned-admin-select";

/** Approve/reject actions for a `pending_approval` supplier (flat approval). */
export function SupplierApprovalPanel({ supplier }: { supplier: Supplier }) {
  const { approve, reject } = useSupplierApprovalMutations();
  const { data: reasons } = useRejectionReasons("supplier");
  const [assignedAdminId, setAssignedAdminId] = useState<number | null>(
    supplier.assigned_admin_id ?? null
  );
  const [assignedAdminError, setAssignedAdminError] = useState<string | null>(
    null
  );
  const [rejectOpen, setRejectOpen] = useState(false);

  const needsAssignedAdmin = !supplier.assigned_admin_id;

  const handleApprove = () => {
    if (needsAssignedAdmin && !assignedAdminId) {
      setAssignedAdminError("انتخاب کارشناس تأمین الزامی است");
      toast.error("انتخاب کارشناس تأمین الزامی است");
      return;
    }
    approve.mutate(
      {
        id: supplier.id,
        payload: { assigned_admin_id: assignedAdminId ?? undefined },
      },
      {
        onSuccess: () => {
          toast.success("تأمین‌کننده تأیید شد");
          setAssignedAdminError(null);
        },
        onError: (error) => {
          const fieldErrors = getApiFieldErrors(error);
          if (fieldErrors.assigned_admin_id) {
            setAssignedAdminError(fieldErrors.assigned_admin_id);
            toast.error(fieldErrors.assigned_admin_id);
            return;
          }
          toast.error(
            getApiErrorMessage(error, "خطایی رخ داد. دوباره تلاش کنید.")
          );
        },
      }
    );
  };

  const handleReject = (reasonId: number, notes: string) => {
    reject.mutate(
      {
        id: supplier.id,
        payload: {
          rejection_reason_id: reasonId,
          rejection_notes: notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("تأمین‌کننده رد شد");
          setRejectOpen(false);
        },
        onError: (error) =>
          toast.error(
            getApiErrorMessage(error, "خطایی رخ داد. دوباره تلاش کنید.")
          ),
      }
    );
  };

  return (
    <SectionCard title="تأیید تأمین‌کننده">
      <div className="space-y-4">
        <FormField
          label="کارشناس تأمین"
          hint={
            needsAssignedAdmin ? (
              <span className="text-xs text-amber-600">
                برای تأیید، تعیین کارشناس تأمین الزامی است.
              </span>
            ) : undefined
          }
          error={assignedAdminError ?? undefined}
        >
          <AssignedAdminSelect
            instanceId="supplier-approval-assigned-admin"
            value={assignedAdminId}
            onChange={(next) => {
              setAssignedAdminId(next);
              setAssignedAdminError(null);
            }}
            isPrintedOnly={Boolean(supplier.is_printed_only)}
          />
        </FormField>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            className="border border-red-200 bg-white text-red-600"
            onClick={() => setRejectOpen(true)}
            disabled={reject.isPending}
          >
            رد تأمین‌کننده
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleApprove}
            disabled={approve.isPending}
          >
            {approve.isPending ? "در حال تأیید..." : "تأیید تأمین‌کننده"}
          </Button>
        </div>
      </div>

      <RejectionModal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        reasons={reasons ?? []}
        onSubmit={handleReject}
        isLoading={reject.isPending}
        title="رد تأمین‌کننده"
      />
    </SectionCard>
  );
}
