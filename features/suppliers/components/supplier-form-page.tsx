"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Loader2, Lock } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { useSupplierDetail, useSupplierWizardMutations, SUPPLIER_WIZARD_QUERY_KEYS } from "../hooks/use-suppliers";
import { useAdmins } from "@/features/users/hooks/use-users";
import { SupplierForm } from "./supplier-form";
import { ApprovalPanel } from "./approval-panel";
import { SupplierFormValues } from "../schemas/supplier.schema";
import { Supplier } from "../types/supplier.types";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message || "خطایی رخ داد. دوباره تلاش کنید."
  );
}

export function SupplierFormPage({ editId }: { editId?: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { create, update } = useSupplierWizardMutations();
  const isEdit = typeof editId === "number";

  const { data: detail, isLoading: loadingDetail } = useSupplierDetail(editId ?? 0);
  const { data: adminsData, isLoading: loadingAdmins } = useAdmins({ per_page: 1000 });
  const marketers = adminsData?.data ?? [];

  const locked = isEdit && detail?.status === "pending_approval";

  const afterSaved = () => {
    queryClient.invalidateQueries({ queryKey: SUPPLIER_WIZARD_QUERY_KEYS });
    router.push("/dashboard/suppliers");
  };

  const handleSubmit = (values: SupplierFormValues) => {
    if (isEdit) {
      update.mutate(
        { id: editId, values },
        {
          onSuccess: () => {
            toast.success("تأمین‌کننده با موفقیت بروزرسانی شد");
            afterSaved();
          },
          onError: (error) => toast.error(getErrorMessage(error)),
        }
      );
    } else {
      create.mutate(values, {
        onSuccess: (created: Supplier) => {
          toast.success("تأمین‌کننده با موفقیت ایجاد شد");
          const approvalId = created?.approval_request?.id;
          if (approvalId) {
            router.push(`/dashboard/approval-requests/${approvalId}`);
          } else {
            afterSaved();
          }
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      });
    }
  };

  if (isEdit && (loadingDetail || loadingAdmins)) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={isEdit ? "ویرایش تأمین‌کننده" : "افزودن تأمین‌کننده"}
        description="مراحل را به‌ترتیب طی کنید؛ تأمین‌کننده در پایان منتشر می‌شود"
      />

      {locked && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <Lock className="h-4 w-4 shrink-0" />
          این تأمین‌کننده در انتظار تأیید است و تا زمان تعیین تکلیف درخواست، قابل ویرایش نیست.
        </div>
      )}

      {detail?.approval_request && <ApprovalPanel approvalRequest={detail.approval_request} />}

      <SupplierForm
        initialData={isEdit ? (detail ?? null) : null}
        marketers={marketers}
        onSubmit={handleSubmit}
        isLoading={create.isPending || update.isPending}
        locked={locked}
      />
    </div>
  );
}