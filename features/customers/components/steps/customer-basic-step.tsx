"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { FIELD_LIMITS, onlyDigits } from "@/lib/utils";
import { useLeadOptionChoices } from "@/features/lead-options/hooks/use-lead-options";
import type {
  CustomerBasicValues,
  CustomerFormValues,
} from "../../schemas/customer.schema";

export function CustomerBasicFields({
  formMethods,
  canToggleActive = true,
}: {
  formMethods: UseFormReturn<CustomerBasicValues>;
  canToggleActive?: boolean;
}) {
  const { register, control, formState, watch, setValue } = formMethods;
  const isActive = watch("is_active");
  const industry = watch("industry");
  const industryOptions = useLeadOptionChoices("industry");

  // sady: فقط رقم (با تبدیل ارقام فارسی/عربی به لاتین) برای شناسه ملی، کد سپیدار و کد اقتصادی
  const setDigits = (
    name: "national_id" | "sepidar_code" | "economic_code",
    raw: string
  ) => {
    const maxLength =
      name === "national_id"
        ? FIELD_LIMITS.nationalId
        : name === "economic_code"
          ? FIELD_LIMITS.economicCode
          : undefined;
    setValue(name, onlyDigits(raw, maxLength), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="نام حقوقی *"
          htmlFor="customer-legal-name"
          error={formState.errors.legal_name?.message}
        >
          <Input id="customer-legal-name" {...register("legal_name")} />
        </FormField>

        <FormField
          label="نام تجاری *"
          htmlFor="customer-trade-name"
          error={formState.errors.trade_name?.message}
        >
          <Input id="customer-trade-name" {...register("trade_name")} />
        </FormField>

        <FormField
          label="صنعت *"
          htmlFor="customer-industry"
          error={formState.errors.industry?.message}
        >
          <Controller
            control={control}
            name="industry"
            render={({ field }) => (
              <Select
                instanceId="customer-industry"
                isClearable
                placeholder="انتخاب صنعت..."
                options={industryOptions}
                value={industryOptions.find((o) => o.value === field.value) ?? null}
                onChange={(opt) => {
                  field.onChange(opt?.value ?? undefined);
                  if (opt?.value !== "other") {
                    setValue("other_values.industry", "", { shouldDirty: true });
                  }
                }}
              />
            )}
          />
        </FormField>

        <FormField label="صنعت دیگر" htmlFor="customer-other-industry">
          <Controller
            control={control}
            name="other_industry"
            render={({ field }) => (
              <Select
                instanceId="customer-other-industry"
                isClearable
                placeholder="انتخاب صنعت..."
                options={industryOptions}
                value={industryOptions.find((o) => o.value === field.value) ?? null}
                onChange={(opt) => field.onChange(opt?.value ?? "")}
              />
            )}
          />
        </FormField>

        {industry === "other" && (
          <FormField label="سایر صنعت (متن آزاد)" htmlFor="customer-other-values-industry">
            <Controller
              control={control}
              name="other_values.industry"
              render={({ field }) => (
                <Input
                  id="customer-other-values-industry"
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(e.target.value)}
                />
              )}
            />
          </FormField>
        )}

        <FormField label="نوع سازمان" htmlFor="customer-organization-type">
          <Input
            id="customer-organization-type"
            placeholder="مثلا سهامی خاص..."
            {...register("organization_type")}
          />
        </FormField>

        <FormField label="وب‌سایت" htmlFor="customer-website">
          <Input
            id="customer-website"
            dir="ltr"
            placeholder="example.com"
            {...register("website")}
          />
        </FormField>

        <FormField label="ایمیل" htmlFor="customer-email" error={formState.errors.email?.message}>
          <Input id="customer-email" dir="ltr" {...register("email")} />
        </FormField>

        <FormField
          label="شناسه ملی *"
          htmlFor="customer-national-id"
          error={formState.errors.national_id?.message}
        >
          <Input
            id="customer-national-id"
            dir="ltr"
            inputMode="numeric"
            maxLength={FIELD_LIMITS.nationalId}
            {...register("national_id")}
            value={watch("national_id") ?? ""}
            onChange={(e) => setDigits("national_id", e.target.value)}
          />
        </FormField>

        <FormField
          label="کد سپیدار *"
          htmlFor="customer-sepidar-code"
          error={formState.errors.sepidar_code?.message}
        >
          <Input
            id="customer-sepidar-code"
            dir="ltr"
            inputMode="numeric"
            {...register("sepidar_code")}
            value={watch("sepidar_code") ?? ""}
            onChange={(e) => setDigits("sepidar_code", e.target.value)}
          />
        </FormField>

        <FormField label="کد اقتصادی" htmlFor="customer-economic-code">
          <Input
            id="customer-economic-code"
            dir="ltr"
            inputMode="numeric"
            maxLength={FIELD_LIMITS.economicCode}
            {...register("economic_code")}
            value={watch("economic_code") ?? ""}
            onChange={(e) => setDigits("economic_code", e.target.value)}
          />
        </FormField>

        <FormField label="تعداد کارکنان" htmlFor="customer-employees">
          {/* sady: تعداد کارکنان فقط رقم؛ ارقام فارسی/عربی به لاتین تبدیل می‌شوند */}
          <Input
            id="customer-employees"
            dir="ltr"
            inputMode="numeric"
            value={watch("number_of_employees") ?? ""}
            onChange={(e) => {
              const digits = onlyDigits(e.target.value);
              setValue(
                "number_of_employees",
                digits === "" ? undefined : Number(digits),
                { shouldDirty: true, shouldValidate: true }
              );
            }}
          />
        </FormField>

        {canToggleActive && (
          <FormField label="وضعیت">
            <Toggle
              checked={isActive}
              onChange={(value) =>
                setValue("is_active", value, { shouldDirty: true })
              }
              label={isActive ? "فعال" : "غیرفعال"}
            />
          </FormField>
        )}
      </div>
    </div>
  );
}

export function CustomerBasicStep({
  formMethods,
  canToggleActive = true,
}: {
  formMethods: UseFormReturn<CustomerFormValues>;
  canToggleActive?: boolean;
}) {
  return (
    <CustomerBasicFields
      formMethods={formMethods as unknown as UseFormReturn<CustomerBasicValues>}
      canToggleActive={canToggleActive}
    />
  );
}
