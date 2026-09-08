"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import {
  OPERATION_QUERY_KEYS,
  useOperations,
  useOperationGroups,
  useOperationMutations,
} from "../hooks/use-operations";
import type { OperationFormValues } from "../schemas/operation.schema";
import { OperationForm } from "./operation-form";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

export function OperationFormPage({ operationId }: { operationId?: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { createOperation: createMutation, updateOperation: updateMutation } =
    useOperationMutations();
  const isEditMode = typeof operationId === "number";

  // Backend has no `show` endpoint for operations — load from the list.
  const { data: opsData, isLoading } = useOperations(
    isEditMode ? { per_page: 1000 } : undefined,
    isEditMode
  );
  const { data: groups } = useOperationGroups();

  const operation = useMemo(
    () => (opsData?.data ?? []).find((o) => o.id === operationId) ?? null,
    [opsData, operationId]
  );

  const afterSaved = () => {
    queryClient.invalidateQueries({ queryKey: OPERATION_QUERY_KEYS.all });
    router.push("/dashboard/operations");
  };

  const handleSubmit = (values: OperationFormValues) => {
    if (isEditMode) {
      updateMutation.mutate(
        { id: operationId!, payload: values },
        {
          onSuccess: () => {
            toast.success("عملیات با موفقیت بروزرسانی شد");
            afterSaved();
          },
          onError: (e) => toast.error(getErrorMessage(e)),
        }
      );
    } else {
      createMutation.mutate(values, {
        onSuccess: () => {
          toast.success("عملیات با موفقیت ایجاد شد");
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
        title={isEditMode ? `ویرایش عملیات: ${operation?.name ?? ""}` : "افزودن عملیات"}
        description="اطلاعات عملیات تولید را وارد کنید"
      />
      <OperationForm
        initialData={isEditMode ? operation : null}
        groups={groups ?? []}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}