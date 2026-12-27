"use client";

import { UseFormReturn } from "react-hook-form";
import { SupplierFormValues, SUPPLIER_NATURE_OPTIONS } from "../../schemas/supplier.schema";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { cn, FIELD_LIMITS, onlyDigits } from "@/lib/utils";

interface IdentityStepProps {
  formMethods: UseFormReturn<SupplierFormValues>;
  /** Hide the primary contact mobile field (managed by the phones editor in edit mode). */
  showContactMobile?: boolean;
}

/** Creation fields only (section 1). */
export function IdentityStep({
  formMethods,
  showContactMobile = true,
}: IdentityStepProps) {
  const { register, watch, setValue, clearErrors, formState: { errors } } = formMethods;
  const isLegal = watch("nature") === "legal";

  // sady: فقط رقم (با تبدیل ارقام فارسی/عربی به لاتین) برای کد سپیدار و شماره همراه
  const setDigits = (
    name: "supplier_sepidar_code" | "contact_mobile",
    raw: string
  ) => {
    const value =
      name === "contact_mobile"
        ? onlyDigits(raw, FIELD_LIMITS.mobile)
        : onlyDigits(raw);
    setValue(name, value, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const chooseNature = (nature: "legal" | "natural") => {
    clearErrors(["legal_name", "supplier_name"]);
    setValue("nature", nature, { shouldDirty: true, shouldValidate: true });
  };

  return (
    <div className="space-y-6">
      {/* Supplier Nature */}
      <div className="space-y-3">
        <p className="text-sm font-semibold text-gray-900">ماهیت تامین‌کننده</p>
        <div className="flex flex-wrap gap-3">
          {SUPPLIER_NATURE_OPTIONS.map((opt) => {
            const active = watch("nature") === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => chooseNature(opt.value)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors",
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

      {/* Identity Information (conditional) */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-900">اطلاعات هویتی</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {isLegal ? (
            <FormField label="نام تامین‌کننده (حقوقی) *" htmlFor="supplier-legal-name" error={errors.legal_name?.message}>
              <Input id="supplier-legal-name" placeholder="نام حقوقی ثبت‌شده" {...register("legal_name")} />
            </FormField>
          ) : (
            <FormField label="نام تامین‌کننده (حقیقی) *" htmlFor="supplier-name" error={errors.supplier_name?.message}>
              <Input id="supplier-name" placeholder="مثال: چاپ آریا" {...register("supplier_name")} />
            </FormField>
          )}
          <FormField
            label="کد سپیدار"
            htmlFor="supplier-sepidar-code"
            error={errors.supplier_sepidar_code?.message}
          >
            <Input
              id="supplier-sepidar-code"
              dir="ltr"
              inputMode="numeric"
              placeholder="مثلاً: 1001"
              {...register("supplier_sepidar_code")}
              value={watch("supplier_sepidar_code") ?? ""}
              onChange={(e) => setDigits("supplier_sepidar_code", e.target.value)}
            />
          </FormField>
        </div>
      </div>

      {/* Contact & Location */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-900">اطلاعات تماس و موقعیت</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="نام و نام خانوادگی رابط *" htmlFor="supplier-contact-name" error={errors.contact_name?.message}>
            <Input id="supplier-contact-name" placeholder="نام و نام خانوادگی" {...register("contact_name")} />
          </FormField>
          {showContactMobile && (
            <FormField label="شماره همراه رابط *" htmlFor="supplier-contact-mobile" error={errors.contact_mobile?.message}>
              <Input
                id="supplier-contact-mobile"
                dir="ltr"
                inputMode="numeric"
                maxLength={FIELD_LIMITS.mobile}
                placeholder="۰۹..."
                {...register("contact_mobile")}
                value={watch("contact_mobile") ?? ""}
                onChange={(e) => setDigits("contact_mobile", e.target.value)}
              />
            </FormField>
          )}
        </div>
        <FormField label="آدرس مرکزی شرکت *" htmlFor="supplier-office" error={errors.head_office_address?.message}>
          <Input id="supplier-office" placeholder="استان، شهر، منطقه، خیابان، پلاک، واحد و کدپستی" {...register("head_office_address")} />
        </FormField>
      </div>
    </div>
  );
}
