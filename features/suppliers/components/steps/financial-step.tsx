"use client";

import { UseFormReturn } from "react-hook-form";
import { SupplierFormValues } from "../../schemas/supplier.schema";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FinancialStepProps {
  formMethods: UseFormReturn<SupplierFormValues>;
}

export function FinancialStep({ formMethods }: FinancialStepProps) {
  const { register, watch, setValue, formState: { errors } } = formMethods;
  const vatStatus = watch("vat_status");

  const chooseVat = (value: "yes" | "no") => {
    setValue("vat_status", value, { shouldDirty: true, shouldValidate: true });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="نام مدیر مالی / مسئول حسابداری *"
          htmlFor="supplier-financial-manager"
          error={errors.financial_manager_name?.message}
        >
          <Input id="supplier-financial-manager" placeholder="نام و نام خانوادگی" {...register("financial_manager_name")} />
        </FormField>
        <FormField label="شماره تماس مستقیم مدیر مالی" htmlFor="supplier-financial-mobile">
          <Input id="supplier-financial-mobile" dir="ltr" placeholder="۰۹..." {...register("financial_manager_mobile")} />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="نام صاحب حساب تاییدشده *" htmlFor="supplier-account-holder" error={errors.account_holder?.message}>
          <Input id="supplier-account-holder" placeholder="مطابق حساب بانکی" {...register("account_holder")} />
        </FormField>
        <FormField label="شماره حساب *" htmlFor="supplier-account-number" error={errors.account_number?.message}>
          <Input id="supplier-account-number" dir="ltr" placeholder="شماره حساب بانکی" {...register("account_number")} />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="شماره کارت" htmlFor="supplier-card" error={errors.card_number?.message}>
          <Input id="supplier-card" dir="ltr" placeholder="۱۶ رقم" {...register("card_number")} />
        </FormField>
        <FormField label="شماره شبا *" htmlFor="supplier-sheba" error={errors.sheba_number?.message}>
          <Input id="supplier-sheba" dir="ltr" placeholder="IR _________" {...register("sheba_number")} />
        </FormField>
      </div>

      <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <p className="text-sm font-semibold text-gray-900">وضعیت مالیات بر ارزش افزوده *</p>
        <p className="text-xs text-gray-500">آیا فاکتور رسمی با ارزش افزوده صادر می‌کند؟</p>
        <div className="flex gap-3">
          {(
            [
              { value: "yes" as const, label: "بله" },
              { value: "no" as const, label: "خیر" },
            ]
          ).map((opt) => {
            const active = vatStatus === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => chooseVat(opt.value)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "border-main-600 bg-main-50 text-main-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                )}
              >
                <span
                  className={cn(
                    "flex h-4 w-4 items-center justify-center rounded-full border",
                    active ? "border-main-600 bg-main-600" : "border-gray-300"
                  )}
                >
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}