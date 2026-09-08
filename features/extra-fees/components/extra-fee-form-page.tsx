"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import {
  EXTRA_FEE_QUERY_KEYS,
  useExtraFee,
  useExtraFeeMutations,
} from "../hooks/use-extra-fees";
import type { ExtraFeeFormValues } from "../schemas/extra-fee.schema";
import { ExtraFeeForm } from "./extra-fee-form";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

export function ExtraFeeFormPage({ feeId }: { feeId?: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { createExtraFee: createMutation, updateExtraFee: updateMutation } =
    useExtraFeeMutations();
  const isEditMode = typeof feeId === "number";

  const { data: fee, isLoading } = useExtraFee(feeId ?? 0);

  const afterSaved = () => {
    queryClient.invalidateQueries({ queryKey: EXTRA_FEE_QUERY_KEYS.all });
    router.push("/dashboard/extra-fees");
  };

  const handleSubmit = (values: ExtraFeeFormValues) => {
    if (isEditMode) {
      updateMutation.mutate(
        { id: feeId!, payload: values },
        {
          onSuccess: () => {
            toast.success("هزینه با موفقیت بروزرسانی شد");
            afterSaved();
          },
          onError: (e) => toast.error(getErrorMessage(e)),
        }
      );
    } else {
      createMutation.mutate(values, {
        onSuccess: () => {
          toast.success("هزینه با موفقیت ایجاد شد");
          afterSaved();
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      });
    }
  };

  if (isEditMode && isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={isEditMode ? `ویرایش هزینه: ${fee?.name ?? ""}` : "افزودن هزینه اضافه"}
        description="هزینه‌های اضافه قابل اتصال به باندل‌ها"
      />
      <ExtraFeeForm
        initialData={isEditMode ? (fee ?? null) : null}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}