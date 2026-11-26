// features/sales-coupons/components/create-coupon-modal.tsx
"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { PriceInput } from "@/components/ui/price-input";
import {
  createSalesCouponSchema,
  type CreateSalesCouponFormValues,
} from "../schemas/sales-coupon.schema";
import type { CreateSalesCouponPayload } from "../types";

interface CreateCouponModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateSalesCouponPayload) => void;
  isPending: boolean;
}

export function CreateCouponModal({
  open,
  onClose,
  onSubmit,
  isPending,
}: CreateCouponModalProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateSalesCouponFormValues>({
    resolver: zodResolver(createSalesCouponSchema),
    defaultValues: { amount: "" },
  });

  useEffect(() => {
    if (open) reset({ amount: "" });
  }, [open, reset]);

  const submit = (values: CreateSalesCouponFormValues) => {
    onSubmit({ amount: Number(values.amount) });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ساخت کد تخفیف"
      description="کد تخفیف جدید با مبلغ ثابت ایجاد کنید."
    >
      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
        <div className="rounded-lg border border-gray-200 bg-[#f8f9fa] p-3">
          <p className="text-right text-xs text-gray-800">
            کد تخفیف به صورت خودکار توسط سیستم تولید می‌شود. مبلغ کد تخفیف از
            بودجه فعال فصل جاری رزرو می‌شود.
          </p>
        </div>

        <FormField label="مبلغ تخفیف" error={errors.amount?.message}>
          <Controller
            control={control}
            name="amount"
            render={({ field }) => (
              <PriceInput
                value={field.value}
                onValueChange={field.onChange}
                placeholder="مثال: ۱,۰۰۰,۰۰۰ ریال"
              />
            )}
          />
        </FormField>

        <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isPending}
          >
            انصراف
          </Button>
          <Button type="submit" variant="default" disabled={isPending}>
            {isPending ? "در حال ساخت..." : "ساخت کد تخفیف"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
