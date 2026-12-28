"use client";

import { UseFormReturn } from "react-hook-form";
import { SupplierFormValues } from "../../schemas/supplier.schema";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { FIELD_LIMITS, onlyDigits } from "@/lib/utils";
import { BankAccountsEditor } from "../bank-accounts-editor";

interface FinancialStepProps {
  formMethods: UseFormReturn<SupplierFormValues>;
  /** Show the Sepidar code here when the identity section is hidden (completion form). */
  showSepidarCode?: boolean;
}

/** Completion fields only (section 2). */
export function FinancialStep({
  formMethods,
  showSepidarCode = false,
}: FinancialStepProps) {
  const { register, watch, setValue, formState: { errors } } = formMethods;
  const isLegal = watch("nature") === "legal";
  const bankAccounts = watch("bank_accounts") ?? [];

  // sady: فقط رقم (با تبدیل ارقام فارسی/عربی به لاتین) برای شماره‌های تلفن
  const setDigits = (
    name:
      | "national_id"
      | "national_code"
      | "economic_code"
      | "landline"
      | "financial_manager_mobile"
      | "supplier_sepidar_code",
    raw: string
  ) => {
    const maxLength =
      name === "national_id"
        ? FIELD_LIMITS.nationalId
        : name === "national_code"
          ? FIELD_LIMITS.nationalCode
          : name === "economic_code"
            ? FIELD_LIMITS.economicCode
            : name === "supplier_sepidar_code"
              ? undefined
              : FIELD_LIMITS.landline;
    setValue(name, onlyDigits(raw, maxLength), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <div className="space-y-6">
      {showSepidarCode && (
        <FormField
          label="کد سپیدار"
          htmlFor="supplier-sepidar-code-complete"
          error={errors.supplier_sepidar_code?.message}
        >
          <Input
            id="supplier-sepidar-code-complete"
            dir="ltr"
            inputMode="numeric"
            placeholder="مثلاً: 1001"
            {...register("supplier_sepidar_code")}
            value={watch("supplier_sepidar_code") ?? ""}
            onChange={(e) =>
              setDigits("supplier_sepidar_code", e.target.value)
            }
          />
        </FormField>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {isLegal ? (
          <FormField label="شناسه ملی" htmlFor="supplier-national-id" error={errors.national_id?.message}>
            <Input
              id="supplier-national-id"
              dir="ltr"
              inputMode="numeric"
              maxLength={FIELD_LIMITS.nationalId}
              placeholder="شناسه ملی شرکت"
              {...register("national_id")}
              value={watch("national_id") ?? ""}
              onChange={(e) => setDigits("national_id", e.target.value)}
            />
          </FormField>
        ) : (
          <FormField label="کد ملی" htmlFor="supplier-national-code" error={errors.national_code?.message}>
            <Input
              id="supplier-national-code"
              dir="ltr"
              inputMode="numeric"
              maxLength={FIELD_LIMITS.nationalCode}
              placeholder="مثال: ۳۳۴۴۵۵۶۶۷۷"
              {...register("national_code")}
              value={watch("national_code") ?? ""}
              onChange={(e) => setDigits("national_code", e.target.value)}
            />
          </FormField>
        )}
        <FormField label="کد اقتصادی" htmlFor="supplier-economic-code" error={errors.economic_code?.message}>
          <Input
            id="supplier-economic-code"
            dir="ltr"
            inputMode="numeric"
            maxLength={FIELD_LIMITS.economicCode}
            placeholder="کد اقتصادی"
            {...register("economic_code")}
            value={watch("economic_code") ?? ""}
            onChange={(e) => setDigits("economic_code", e.target.value)}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="تلفن ثابت" htmlFor="supplier-landline" error={errors.landline?.message}>
          <Input
            id="supplier-landline"
            dir="ltr"
            inputMode="numeric"
            maxLength={FIELD_LIMITS.landline}
            placeholder="۰۲۱..."
            {...register("landline")}
            value={watch("landline") ?? ""}
            onChange={(e) => setDigits("landline", e.target.value)}
          />
        </FormField>
        <FormField label="آدرس انبار یا کارگاه" htmlFor="supplier-warehouse" error={errors.warehouse_address?.message}>
          <Input id="supplier-warehouse" placeholder="به‌منظور محاسبه‌ی لجستیک ورودی، پیک و تحویل کالا" {...register("warehouse_address")} />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="نام مسئول حسابداری"
          htmlFor="supplier-financial-manager"
          error={errors.financial_manager_name?.message}
        >
          <Input id="supplier-financial-manager" placeholder="نام و نام خانوادگی" {...register("financial_manager_name")} />
        </FormField>
        <FormField
          label="شماره مسئول حسابداری"
          htmlFor="supplier-financial-mobile"
          error={errors.financial_manager_mobile?.message}
        >
          <Input
            id="supplier-financial-mobile"
            dir="ltr"
            inputMode="numeric"
            maxLength={FIELD_LIMITS.mobile}
            placeholder="۰۹..."
            {...register("financial_manager_mobile")}
            value={watch("financial_manager_mobile") ?? ""}
            onChange={(e) => setDigits("financial_manager_mobile", e.target.value)}
          />
        </FormField>
      </div>

      <div className="space-y-3 rounded-lg border border-gray-200 p-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">حساب‌های بانکی</h3>
          <p className="mt-0.5 text-xs text-gray-500">
            برای تکمیل پروفایل، حداقل یک حساب بانکی کامل لازم است.
          </p>
        </div>
        <BankAccountsEditor
          value={bankAccounts}
          onChange={(next) =>
            setValue("bank_accounts", next, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          error={
            errors.bank_accounts
              ? "اطلاعات حساب بانکی را کامل کنید"
              : undefined
          }
        />
      </div>
    </div>
  );
}
