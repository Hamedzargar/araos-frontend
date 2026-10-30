"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/utils";
import {
  adjustStockSchema,
  type AdjustStockFormValues,
} from "../schemas/warehouse.schema";
import { useAdjustStock } from "../hooks/use-warehouses";
import type { WarehouseStockItem } from "../types";

interface AdjustStockModalProps {
  item: WarehouseStockItem | null;
  onClose: () => void;
}

export function AdjustStockModal({ item, onClose }: AdjustStockModalProps) {
  const { adjust } = useAdjustStock();
  const form = useForm<AdjustStockFormValues>({
    resolver: zodResolver(adjustStockSchema),
    defaultValues: { quantity: 0, notes: "" },
  });

  useEffect(() => {
    if (item) form.reset({ quantity: 0, notes: "" });
  }, [item, form]);

  const onSubmit = form.handleSubmit((values) => {
    if (!item) return;
    adjust.mutate(
      {
        warehouse_id: item.warehouse_id,
        product_id: item.product_id,
        quantity: values.quantity,
        notes: values.notes || undefined,
      },
      {
        onSuccess: () => {
          toast.success("موجودی تعدیل شد");
          onClose();
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      }
    );
  });

  return (
    <Modal open={!!item} onClose={onClose} title="تعدیل موجودی">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <p className="text-sm text-gray-600">{item?.product_name}</p>

        <FormField
          label="مقدار تعدیل *"
          htmlFor="adjust-quantity"
          error={form.formState.errors.quantity?.message}
          hint={
            <span className="text-[11px] text-gray-400">
              مقدار منفی موجودی را کاهش می‌دهد
            </span>
          }
        >
          <Input
            id="adjust-quantity"
            type="number"
            dir="ltr"
            {...form.register("quantity", { valueAsNumber: true })}
          />
        </FormField>

        <FormField label="توضیحات" htmlFor="adjust-notes">
          <Textarea
            id="adjust-notes"
            rows={3}
            className="resize-none"
            {...form.register("notes")}
          />
        </FormField>

        <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={adjust.isPending}>
            {adjust.isPending ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
