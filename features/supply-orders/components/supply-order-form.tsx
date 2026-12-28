"use client";

import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { ActionIcon } from "@/components/ui/action-icon";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { AsyncSelect, Select } from "@/components/ui/select";
import { productService } from "@/features/products/services/product.service";
import {
  supplyOrderSchema,
  type SupplyOrderFormValues,
} from "../schemas/supply-order.schema";

interface SupplyOrderFormProps {
  supplierOptions: { value: number; label: string }[];
  warehouseOptions: { value: number; label: string }[];
  onSubmit: (values: SupplyOrderFormValues) => void;
  isLoading?: boolean;
}

export function SupplyOrderForm({
  supplierOptions,
  warehouseOptions,
  onSubmit,
  isLoading = false,
}: SupplyOrderFormProps) {
  const form = useForm<SupplyOrderFormValues>({
    resolver: zodResolver(supplyOrderSchema),
    defaultValues: {
      supplier_id: 0,
      warehouse_id: null,
      items: [{ product_id: 0, quantity: 1 }],
    },
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });
  const [productLabels, setProductLabels] = useState<Record<number, string>>({});

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-6 sm:grid-cols-2">
        <FormField
          label="تأمین‌کننده *"
          error={form.formState.errors.supplier_id?.message}
        >
          <Controller
            control={form.control}
            name="supplier_id"
            render={({ field }) => (
              <Select
                instanceId="so-supplier"
                options={supplierOptions}
                value={
                  supplierOptions.find((option) => option.value === field.value) ??
                  null
                }
                onChange={(option) =>
                  field.onChange(option ? Number(option.value) : 0)
                }
              />
            )}
          />
        </FormField>

        <FormField
          label="انبار"
          hint={
            <span className="text-[11px] text-gray-400">
              پیش‌فرض: انبار پیش‌فرض کالا (اصلی یا دپو)
            </span>
          }
        >
          <Controller
            control={form.control}
            name="warehouse_id"
            render={({ field }) => (
              <Select
                instanceId="so-warehouse"
                isClearable
                options={warehouseOptions}
                value={
                  warehouseOptions.find(
                    (option) => option.value === field.value
                  ) ?? null
                }
                onChange={(option) =>
                  field.onChange(option ? Number(option.value) : null)
                }
              />
            )}
          />
        </FormField>
      </div>

      <div className="rounded-xl border border-gray-200 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-bold">اقلام سفارش</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ product_id: 0, quantity: 1 })}
          >
            <Plus className="h-4 w-4" />
            افزودن کالا
          </Button>
        </div>

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-3">
              <div className="flex-1">
                <Controller
                  control={form.control}
                  name={`items.${index}.product_id`}
                  render={({ field: itemField }) => (
                    <AsyncSelect
                      instanceId={`so-product-${index}`}
                      defaultOptions
                      placeholder="جست‌وجوی کالا..."
                      value={
                        itemField.value
                          ? {
                              value: itemField.value,
                              label: productLabels[itemField.value] ?? "",
                            }
                          : null
                      }
                      onChange={(option) => {
                        itemField.onChange(option ? Number(option.value) : 0);
                        if (option) {
                          setProductLabels((prev) => ({
                            ...prev,
                            [Number(option.value)]: option.label,
                          }));
                        }
                      }}
                      loadOptions={async (input) =>
                        (await productService.search(input)).map((product) => ({
                          value: product.id,
                          label: product.name,
                        }))
                      }
                    />
                  )}
                />
                {form.formState.errors.items?.[index]?.product_id && (
                  <p className="mt-1 text-xs text-red-500">
                    {form.formState.errors.items[index]?.product_id?.message}
                  </p>
                )}
              </div>

              <div className="w-28">
                <Input
                  type="number"
                  min={1}
                  dir="ltr"
                  {...form.register(`items.${index}.quantity`, {
                    valueAsNumber: true,
                  })}
                />
                {form.formState.errors.items?.[index]?.quantity && (
                  <p className="mt-1 text-xs text-red-500">
                    {form.formState.errors.items[index]?.quantity?.message}
                  </p>
                )}
              </div>

              <ActionIcon
                icon={Trash2}
                label="حذف"
                tone="red"
                disabled={fields.length === 1}
                onClick={() => remove(index)}
              />
            </div>
          ))}
        </div>
      </div>

      <Button type="submit" variant="primary" disabled={isLoading}>
        {isLoading ? "در حال ذخیره..." : "ایجاد سفارش"}
      </Button>
    </form>
  );
}
