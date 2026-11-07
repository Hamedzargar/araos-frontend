// features/finance-coupon-budgets/components/assign-budget-modal.tsx
"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { PriceInput } from "@/components/ui/price-input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  assignCouponBudgetSchema,
  type AssignCouponBudgetFormValues,
} from "../schemas/coupon-budget.schema";
import { COUPON_QUARTERS, type AssignCouponBudgetPayload } from "../types";

interface AssignBudgetModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: AssignCouponBudgetPayload) => void;
  isPending: boolean;
  currentYear: number;
}

export function AssignBudgetModal({
  open,
  onClose,
  onSubmit,
  isPending,
  currentYear,
}: AssignBudgetModalProps) {
  const yearOptions = Array.from({ length: 6 }, (_, index) => {
    const year = currentYear - index;
    return { value: year, label: String(year) };
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AssignCouponBudgetFormValues>({
    resolver: zodResolver(assignCouponBudgetSchema),
    defaultValues: {
      year: currentYear,
      quarter: 1,
      amount: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        year: currentYear,
        quarter: 1,
        amount: "",
        notes: "",
      });
    }
  }, [open, currentYear, reset]);

  const submit = (values: AssignCouponBudgetFormValues) => {
    onSubmit({
      year: values.year,
      quarter: values.quarter as AssignCouponBudgetPayload["quarter"],
      amount: Number(values.amount),
      notes: values.notes || undefined,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تخصیص بودجه"
      size="lg"
    >
      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
        <div className="flex items-start gap-2 rounded-lg border border-gray-200 bg-[#f8f9fa] p-3">
          <p className="text-right text-xs text-gray-800">
            بودجه تخفیف برای هر فصل از سال به‌صورت مستقل تعریف می‌شود و فقط تا
            پایان همان فصل اعتبار دارد.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField label="سال" error={errors.year?.message}>
            <Controller
              control={control}
              name="year"
              render={({ field }) => (
                <Select
                  instanceId="coupon-budget-year"
                  options={yearOptions}
                  value={
                    yearOptions.find(
                      (option) => option.value === field.value
                    ) ?? null
                  }
                  onChange={(option) =>
                    field.onChange(option ? Number(option.value) : currentYear)
                  }
                />
              )}
            />
          </FormField>

          <FormField label="فصل" error={errors.quarter?.message}>
            <Controller
              control={control}
              name="quarter"
              render={({ field }) => (
                <Select
                  instanceId="coupon-budget-quarter"
                  options={[...COUPON_QUARTERS]}
                  value={
                    COUPON_QUARTERS.find(
                      (option) => option.value === field.value
                    ) ?? null
                  }
                  onChange={(option) =>
                    field.onChange(option ? Number(option.value) : 1)
                  }
                />
              )}
            />
          </FormField>
        </div>

        <FormField label="مبلغ تخصیص" error={errors.amount?.message}>
          <Controller
            control={control}
            name="amount"
            render={({ field }) => (
              <PriceInput
                value={field.value}
                onValueChange={field.onChange}
                placeholder="مثال: ۳,۰۰۰,۰۰۰,۰۰۰ ریال"
              />
            )}
          />
        </FormField>

        <FormField label="توضیحات تکمیلی" error={errors.notes?.message}>
          <Textarea
            rows={5}
            placeholder="توضیحات تکمیلی"
            {...register("notes")}
          />
        </FormField>

        <div className="flex items-center gap-3">
          <Button type="submit" variant="default" disabled={isPending}>
            {isPending ? "در حال ثبت..." : "ثبت بودجه تخفیف"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="border-gray-800 text-gray-900"
            onClick={onClose}
            disabled={isPending}
          >
            انصراف
          </Button>
        </div>
      </form>
    </Modal>
  );
}
