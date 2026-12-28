"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Loader2, Lock } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  canEditSupplierRecord,
  getSupplyAccess,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { useSupplierDetail, useSupplierWizardMutations, SUPPLIER_WIZARD_QUERY_KEYS } from "../hooks/use-suppliers";
import { SUPPLY_ORDER_QUERY_KEYS } from "@/features/supply-orders/hooks/use-supply-orders";
import { SUPPLY_PAYMENT_REQUEST_QUERY_KEYS } from "@/features/supply-order-finance/hooks/use-supply-order-finance";
import { SupplierForm } from "./supplier-form";
import { SupplierCompletionSummary } from "./supplier-completion-summary";
import { SupplierFormValues } from "../schemas/supplier.schema";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message || "خطایی رخ داد. دوباره تلاش کنید."
  );
}

export function SupplierFormPage({
  editId,
  mode = editId ? "complete" : "create",
}: {
  editId?: number;
  mode?: "create" | "complete" | "edit";
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { create, update } = useSupplierWizardMutations();
  const isEdit = typeof editId === "number";
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const access = getSupplyAccess(permissions);
  const isOfficer = access.hasAny && !access.isManager && !access.isSuperAdmin;
  const assignedAdminRequired =
    isEdit && (access.isManager || access.isSuperAdmin);

  const { data: detail, isLoading: loadingDetail } = useSupplierDetail(editId ?? 0);

  const locked = isEdit && detail?.status === "pending_approval";
  const canEditRecord =
    !isEdit ||
    canEditSupplierRecord(permissions, detail ?? null, admin?.id ?? null);

  const afterSaved = () => {
    queryClient.invalidateQueries({ queryKey: SUPPLIER_WIZARD_QUERY_KEYS });
    // The completion form is reached from supply orders; refresh the order and
    // payment-request data so `supplier.is_profile_completed` is up to date.
    queryClient.invalidateQueries({ queryKey: SUPPLY_ORDER_QUERY_KEYS.all });
    queryClient.invalidateQueries({
      queryKey: SUPPLY_PAYMENT_REQUEST_QUERY_KEYS.all,
    });
    router.push(
      mode === "edit" && editId
        ? `/dashboard/suppliers/${editId}`
        : "/dashboard/suppliers"
    );
  };

  const handleSubmit = (values: SupplierFormValues) => {
    if (assignedAdminRequired && !values.assigned_admin_id) {
      toast.error("انتخاب کارشناس تأمین الزامی است");
      return;
    }
    if (isEdit) {
      update.mutate(
        {
          id: editId,
          values,
          mode: mode === "complete" ? "completion" : undefined,
          omitAssignedAdmin: isOfficer,
        },
        {
          onSuccess: () => {
            toast.success(
              mode === "edit"
                ? "پروفایل تأمین‌کننده با موفقیت بروزرسانی شد"
                : "پروفایل تأمین‌کننده با موفقیت تکمیل شد"
            );
            afterSaved();
          },
          onError: (error) => toast.error(getErrorMessage(error)),
        }
      );
    } else {
      create.mutate({ values, omitAssignedAdmin: isOfficer }, {
        onSuccess: () => {
          toast.success("تأمین‌کننده با موفقیت ایجاد شد");
          afterSaved();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      });
    }
  };

  if (isEdit && loadingDetail) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (isEdit && !canEditRecord) {
    return (
      <div className="w-full space-y-6">
        <PageHeader
          title={
            mode === "edit"
              ? "ویرایش پروفایل تأمین‌کننده"
              : "تکمیل پروفایل تأمین‌کننده"
          }
        />
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <Lock className="h-4 w-4 shrink-0" />
          شما مجاز به ویرایش این تأمین‌کننده نیستید.
        </div>
      </div>
    );
  }

  const title =
    mode === "create"
      ? "افزودن تأمین‌کننده"
      : mode === "edit"
        ? "ویرایش پروفایل تأمین‌کننده"
        : "تکمیل پروفایل تأمین‌کننده";
  const description =
    mode === "create"
      ? "اطلاعات پایه تأمین‌کننده را وارد کنید"
      : mode === "edit"
        ? "اطلاعات تأمین‌کننده را ویرایش کنید"
        : "اطلاعات تکمیلی پروفایل را وارد کنید";

  return (
    <div className="w-full space-y-6">
      <PageHeader title={title} description={description} />

      {locked && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <Lock className="h-4 w-4 shrink-0" />
          این تأمین‌کننده در انتظار تأیید است و تا زمان تعیین تکلیف درخواست، قابل ویرایش نیست.
        </div>
      )}

      {mode === "complete" && detail && (
        <SupplierCompletionSummary supplier={detail} />
      )}

      <SupplierForm
        initialData={isEdit ? (detail ?? null) : null}
        mode={mode}
        onSubmit={handleSubmit}
        isLoading={create.isPending || update.isPending}
        locked={locked}
      />
    </div>
  );
}