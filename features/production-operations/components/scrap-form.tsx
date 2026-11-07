// features/production-operations/components/scrap-form.tsx
"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatPrice } from "@/lib/utils";
import type {
  BulkScrapItem,
  ProductionBatch,
} from "@/features/production-batches/types";
import { bulkScrapSchema } from "../schemas/production-operation.schema";

interface ScrapFormProps {
  batch: ProductionBatch;
  onSubmit: (items: BulkScrapItem[]) => Promise<void>;
  onCancel: () => void;
  isPending: boolean;
}

function batchItem(batch: ProductionBatch, productId: number) {
  return batch.items?.find((item) => item.product_id === productId);
}

function productName(batch: ProductionBatch, productId: number) {
  return batchItem(batch, productId)?.product?.name ?? `محصول #${productId}`;
}

function unitLabel(batch: ProductionBatch, productId: number) {
  const unit = batchItem(batch, productId)?.product?.unit_of_measure;
  return unit?.symbol ?? unit?.name ?? "عدد";
}

export function ScrapForm({
  batch,
  onSubmit,
  onCancel,
  isPending,
}: ScrapFormProps) {
  const items = batch.items ?? [];
  const [selectedProductId, setSelectedProductId] = useState<
    number | undefined
  >(items[0]?.product_id);
  const [quantity, setQuantity] = useState(1);
  const [scrapItems, setScrapItems] = useState<BulkScrapItem[]>([]);

  const selectedItem = items.find(
    (item) => item.product_id === (selectedProductId ?? items[0]?.product_id)
  );
  const effectiveProductId = selectedProductId ?? items[0]?.product_id;
  const maxQuantity = Math.max(1, selectedItem?.required_quantity ?? 1);

  const productOptions = items.map((item) => ({
    value: item.product_id,
    label: item.product?.name ?? `محصول #${item.product_id}`,
  }));

  const handleAdd = () => {
    if (!selectedItem) return;
    const qty = Math.min(Math.max(1, quantity), maxQuantity);

    setScrapItems((current) => {
      const existing = current.find(
        (item) => item.product_id === selectedItem.product_id
      );
      if (existing) {
        return current.map((item) =>
          item.product_id === selectedItem.product_id
            ? {
                ...item,
                quantity: Math.min(item.quantity + qty, maxQuantity),
              }
            : item
        );
      }
      return [
        ...current,
        {
          product_id: selectedItem.product_id,
          quantity: qty,
          type: "scrap",
        },
      ];
    });
    setQuantity(1);
  };

  const handleRemove = (productId: number) => {
    setScrapItems((current) =>
      current.filter((item) => item.product_id !== productId)
    );
  };

  const handleSubmit = async () => {
    const parsed = bulkScrapSchema.safeParse({ items: scrapItems });
    if (!parsed.success) {
      toast.error(
        parsed.error.issues[0]?.message ?? "لیست ضایعات را تکمیل کنید."
      );
      return;
    }

    try {
      await onSubmit(parsed.data.items);
      setScrapItems([]);
    } catch {
      // The page already surfaces the API error.
    }
  };

  const handleCancel = () => {
    setScrapItems([]);
    setQuantity(1);
    onCancel();
  };

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-gray-200 p-6">
      <div className="border-b border-gray-100 pb-4 text-right">
        <h3 className="mb-1 text-base font-bold text-gray-900">
          ثبت ضایعات - {batch.bundle?.name ?? `بچ #${batch.id}`}
        </h3>
        <p className="text-xs text-gray-500">
          اقلام BOM این سفارش — موارد خراب‌شده را انتخاب کنید تا درخواست مجدد به
          انبار ارسال شود.
        </p>
      </div>

      <div className="flex w-full flex-col items-end gap-4 md:flex-row">
        <Button
          variant="default"
          className="shrink-0 bg-black px-6 py-2.5 text-xs hover:bg-gray-800"
          onClick={handleAdd}
          disabled={!selectedItem || isPending}
        >
          افزودن به لیست
        </Button>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity <= 1 || isPending}
            aria-label="کاهش تعداد"
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <div className="w-16">
            <Input
              type="number"
              min={1}
              max={maxQuantity}
              value={quantity}
              onChange={(event) =>
                setQuantity(Number(event.target.value) || 1)
              }
              className="px-1 py-1.5 text-center"
              disabled={isPending}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() =>
              setQuantity((value) => Math.min(maxQuantity, value + 1))
            }
            disabled={quantity >= maxQuantity || isPending}
            aria-label="افزایش تعداد"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        <FormField label="انتخاب قلم BOM" className="w-full flex-1">
          <Select
            instanceId="scrap-bom-item"
            options={productOptions}
            value={
              productOptions.find(
                (option) => option.value === effectiveProductId
              ) ?? null
            }
            onChange={(option) =>
              setSelectedProductId(option ? Number(option.value) : undefined)
            }
            isDisabled={isPending || productOptions.length === 0}
            noOptionsMessage="قلمی برای این سفارش یافت نشد"
          />
        </FormField>
      </div>

      <div className="flex flex-col gap-3">
        <h4 className="text-right text-sm font-bold text-gray-900">
          لیست ضایعات
        </h4>

        {scrapItems.length === 0 ? (
          <p className="py-4 text-center text-xs text-gray-400">
            هنوز قلمی به لیست اضافه نشده است.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {scrapItems.map((item) => (
              <div
                key={item.product_id}
                className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs"
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="px-4 py-1.5 text-[11px] font-bold"
                  onClick={() => handleRemove(item.product_id)}
                  disabled={isPending}
                >
                  حذف
                </Button>
                <span className="font-medium text-gray-700">
                  {productName(batch, item.product_id)} -{" "}
                  {formatPrice(item.quantity)}{" "}
                  {unitLabel(batch, item.product_id)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
        <Button
          variant="outline"
          className="border-gray-800 px-6 py-2.5 text-sm text-gray-900"
          onClick={handleCancel}
          disabled={isPending}
        >
          انصراف
        </Button>
        <Button
          variant="default"
          className="bg-black px-6 py-2.5 text-sm hover:bg-gray-800"
          onClick={handleSubmit}
          disabled={isPending || scrapItems.length === 0}
        >
          {isPending ? "در حال ارسال..." : "ارسال درخواست ضایعات به انبار"}
        </Button>
      </div>
    </div>
  );
}
