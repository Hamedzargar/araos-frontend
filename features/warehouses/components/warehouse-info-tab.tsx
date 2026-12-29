"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { getApiErrorMessage } from "@/lib/utils";
import {
  warehouseSchema,
  type WarehouseFormValues,
} from "../schemas/warehouse.schema";
import { useWarehouseMutations } from "../hooks/use-warehouses";
import type { Warehouse } from "../types";

interface WarehouseInfoTabProps {
  warehouse?: Warehouse;
  isLoading?: boolean;
  readOnly?: boolean;
}

export function WarehouseInfoTab({
  warehouse,
  isLoading = false,
  readOnly = false,
}: WarehouseInfoTabProps) {
  const router = useRouter();
  const { create, update } = useWarehouseMutations();
  const isEdit = !!warehouse;

  const form = useForm<WarehouseFormValues>({
    resolver: zodResolver(warehouseSchema),
    defaultValues: {
      name: warehouse?.name ?? "",
      address: warehouse?.address ?? "",
      is_main: warehouse?.is_main ?? false,
      is_depot: warehouse?.is_depot ?? false,
      is_active: warehouse?.is_active ?? true,
    },
  });

  useEffect(() => {
    if (warehouse) {
      form.reset({
        name: warehouse.name,
        address: warehouse.address ?? "",
        is_main: warehouse.is_main,
        is_depot: warehouse.is_depot,
        is_active: warehouse.is_active,
      });
    }
  }, [warehouse, form]);

  const isPending = create.isPending || update.isPending;

  const onSubmit = form.handleSubmit((values) => {
    if (readOnly) return;
    if (warehouse) {
      update.mutate(
        {
          id: warehouse.id,
          payload: {
            name: values.name,
            address: values.address,
            is_active: values.is_active,
            is_depot: values.is_depot,
          },
        },
        {
          onSuccess: () => toast.success("انبار ذخیره شد"),
          onError: (error) => toast.error(getApiErrorMessage(error)),
        }
      );
    } else {
      create.mutate(values, {
        onSuccess: (created) => {
          toast.success("انبار ایجاد شد");
          router.replace(`/dashboard/warehouses/${created.id}/edit`);
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      });
    }
  });

  return (
    <div className="rounded-xl border border-gray-200 p-6">
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        <FormField
          label="نام انبار *"
          htmlFor="warehouse-name"
          error={form.formState.errors.name?.message}
        >
          <Input
            id="warehouse-name"
            placeholder="انبار اضافات"
            disabled={readOnly}
            {...form.register("name")}
          />
        </FormField>

        <FormField
          label="آدرس *"
          htmlFor="warehouse-address"
          error={form.formState.errors.address?.message}
        >
          <Textarea
            id="warehouse-address"
            rows={5}
            placeholder="پاسداران، بوستان سوم"
            className="resize-none"
            disabled={readOnly}
            {...form.register("address")}
          />
        </FormField>

        {/* sady: گروه‌بندی هر گزینه با توضیح خودش و خط جداکننده بین گزینه‌ها */}
        <div className="divide-y divide-gray-200 rounded-lg border border-gray-200">
          <div className="flex items-start justify-between gap-4 p-3">
            <div className="space-y-1 text-right">
              <p className="text-sm font-medium text-gray-800">
                انبار پیش‌فرض
              </p>
              {isEdit && (
                <p className="text-[11px] text-gray-400">
                  انبار اصلی فقط هنگام ایجاد قابل تعیین است.
                </p>
              )}
            </div>
            <Controller
              control={form.control}
              name="is_main"
              render={({ field }) => (
                <Toggle
                  checked={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    if (value) form.setValue("is_depot", false);
                  }}
                  disabled={isEdit || readOnly}
                />
              )}
            />
          </div>

          <div className="flex items-start justify-between gap-4 p-3">
            <div className="space-y-1 text-right">
              <p className="text-sm font-medium text-gray-800">
                انبار دپو
              </p>
              <p className="text-[11px] text-gray-400">
                کالاهایی که در فرم کالا به این انبار وصل شوند، موجودی‌شان در همین
                انبار دپو می‌شود و تولید از همین انبار می‌خواند.
              </p>
            </div>
            <Controller
              control={form.control}
              name="is_depot"
              render={({ field }) => (
                <Toggle
                  checked={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    if (value) form.setValue("is_main", false);
                  }}
                  disabled={readOnly || (isEdit && Boolean(warehouse?.is_main))}
                />
              )}
            />
          </div>

          <div className="flex items-center justify-between gap-4 p-3">
            <p className="text-sm font-medium text-gray-800">فعال</p>
            <Controller
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <Toggle
                  checked={field.value}
                  onChange={field.onChange}
                  disabled={readOnly}
                />
              )}
            />
          </div>
        </div>

        {!readOnly && (
          <div className="mt-2">
            <Button
              type="submit"
              variant="default"
              disabled={isPending || isLoading}
            >
              {isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
