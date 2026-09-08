"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Select from "react-select";
import { operationFormSchema, OperationFormValues } from "../schemas/operation.schema";
import type { Operation, OperationGroup } from "../types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";

interface OperationFormProps {
  initialData?: Operation | null;
  groups: OperationGroup[];
  onSubmit: (values: OperationFormValues) => void;
  isLoading?: boolean;
}

export function OperationForm({
  initialData,
  groups,
  onSubmit,
  isLoading = false,
}: OperationFormProps) {
  const form = useForm<OperationFormValues>({
    resolver: zodResolver(operationFormSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      price: initialData?.price != null ? Number(initialData.price) : 0,
      operation_group_id: initialData?.operation_group_id ?? null,
      is_active: initialData?.is_active ?? true,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name ?? "",
        price: initialData.price != null ? Number(initialData.price) : 0,
        operation_group_id: initialData.operation_group_id ?? null,
        is_active: initialData.is_active ?? true,
      });
    }
  }, [initialData, form]);

  const groupOptions = groups.map((g) => ({ value: g.id, label: g.name }));

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-xl space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="نام عملیات"
          htmlFor="operation-name"
          error={form.formState.errors.name?.message}
        >
          <Input id="operation-name" placeholder="مثلاً: چاپ دیجیتال" {...form.register("name")} />
        </FormField>

        <FormField
          label="قیمت"
          htmlFor="operation-price"
          error={form.formState.errors.price?.message}
        >
          <Input
            id="operation-price"
            type="number"
            step="0.01"
            dir="ltr"
            {...form.register("price", { valueAsNumber: true })}
          />
        </FormField>
      </div>

      <FormField label="گروه عملیات" htmlFor="operation-group">
        <Select
          instanceId="operation-group"
          isClearable
          placeholder="بدون گروه"
          noOptionsMessage={() => "گروهی یافت نشد"}
          options={groupOptions}
          value={groupOptions.find((o) => o.value === form.watch("operation_group_id")) ?? null}
          onChange={(opt) =>
            form.setValue("operation_group_id", opt?.value ?? null, { shouldDirty: true })
          }
          classNames={{
            control: () =>
              "text-sm !bg-white dark:!bg-zinc-800 !border-gray-300 dark:!border-zinc-700 !rounded-md",
            menu: () => "dark:!bg-zinc-800 border dark:!border-zinc-700 z-20",
            option: ({ isFocused, isSelected }: { isFocused: boolean; isSelected: boolean }) =>
              isSelected
                ? "!bg-blue-600 !text-white"
                : isFocused
                  ? "!bg-blue-50 dark:!bg-zinc-700 !text-gray-900 dark:!text-white"
                  : "!text-gray-900 dark:!text-white",
            singleValue: () => "dark:!text-white",
          }}
        />
      </FormField>

      <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
        <input
          type="checkbox"
          {...form.register("is_active")}
          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        فعال
      </label>

      <Button type="submit" variant="primary" disabled={isLoading}>
        {isLoading ? "در حال ذخیره‌سازی..." : initialData ? "بروزرسانی" : "ایجاد"}
      </Button>
    </form>
  );
}