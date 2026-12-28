"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { formatApiError } from "@/lib/api-error";
import { useRejectionReasonMutations } from "../hooks/use-rejection-reasons";
import {
  rejectionReasonSchema,
  type RejectionReasonFormValues,
} from "../schemas/rejection-reason.schema";
import {
  REJECTION_REASON_CONTEXTS,
  rejectionReasonContextLabel,
  type RejectionReason,
} from "../types";

interface RejectionReasonFormProps {
  initialData?: RejectionReason | null;
  defaultContext: string;
  defaultSortOrder?: number;
  onDone: () => void;
}

export function RejectionReasonForm({
  initialData,
  defaultContext,
  defaultSortOrder = 0,
  onDone,
}: RejectionReasonFormProps) {
  const { create, update } = useRejectionReasonMutations();
  const isEditing = Boolean(initialData);

  const contextOptions = (() => {
    const options = REJECTION_REASON_CONTEXTS.map((item) => ({ ...item }));
    if (
      initialData &&
      !options.some((item) => item.value === initialData.context)
    ) {
      options.push({
        value: initialData.context,
        label: rejectionReasonContextLabel(initialData.context),
      });
    }
    return options;
  })();

  const form = useForm<RejectionReasonFormValues>({
    resolver: zodResolver(rejectionReasonSchema),
    defaultValues: {
      context: initialData?.context ?? defaultContext,
      title: initialData?.title ?? "",
      is_active: initialData?.is_active ?? true,
      sort_order: initialData?.sort_order ?? defaultSortOrder,
    },
  });

  const { register, control, handleSubmit, formState } = form;
  const isPending = create.isPending || update.isPending;

  const onSubmit = handleSubmit((values) => {
    const onSuccess = () => {
      toast.success(isEditing ? "دلیل رد ویرایش شد" : "دلیل رد ایجاد شد");
      onDone();
    };
    const onError = (error: unknown) =>
      toast.error(formatApiError(error, "خطا در ذخیره دلیل رد"));

    if (initialData) {
      update.mutate(
        {
          id: initialData.id,
          payload: {
            title: values.title,
            is_active: values.is_active,
            sort_order: values.sort_order,
          },
        },
        { onSuccess, onError }
      );
    } else {
      create.mutate(
        {
          context: values.context,
          title: values.title,
          is_active: values.is_active,
          sort_order: values.sort_order,
        },
        { onSuccess, onError }
      );
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <FormField
        label="زمینه *"
        error={formState.errors.context?.message}
        hint={
          isEditing ? (
            <span className="text-xs text-gray-500">
              زمینه پس از ایجاد قابل تغییر نیست.
            </span>
          ) : undefined
        }
      >
        <Controller
          control={control}
          name="context"
          render={({ field }) => (
            <Select
              instanceId="rejection-reason-context"
              options={contextOptions}
              value={
                contextOptions.find((item) => item.value === field.value) ??
                null
              }
              onChange={(option) => field.onChange(option?.value ?? "")}
              isDisabled={isEditing}
              placeholder="انتخاب زمینه..."
            />
          )}
        />
      </FormField>

      <FormField
        label="عنوان *"
        htmlFor="rejection-reason-title"
        error={formState.errors.title?.message}
      >
        <Input
          id="rejection-reason-title"
          placeholder="مثلاً اطلاعات ناقص است"
          {...register("title")}
        />
      </FormField>

      <FormField
        label="ترتیب نمایش"
        htmlFor="rejection-reason-sort-order"
        error={formState.errors.sort_order?.message}
      >
        <Controller
          control={control}
          name="sort_order"
          render={({ field }) => (
            <Input
              id="rejection-reason-sort-order"
              type="number"
              dir="ltr"
              min={0}
              value={Number.isNaN(field.value) ? "" : String(field.value)}
              onChange={(e) =>
                field.onChange(
                  e.target.value === "" ? 0 : Number(e.target.value)
                )
              }
            />
          )}
        />
      </FormField>

      <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
        <span className="text-sm text-gray-700">وضعیت</span>
        <Controller
          control={control}
          name="is_active"
          render={({ field }) => (
            <Toggle
              checked={field.value}
              onChange={field.onChange}
              label={field.value ? "فعال" : "غیرفعال"}
            />
          )}
        />
      </div>

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
        <Button variant="ghost" onClick={onDone}>
          انصراف
        </Button>
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "در حال ذخیره..." : "ذخیره"}
        </Button>
      </div>
    </form>
  );
}
