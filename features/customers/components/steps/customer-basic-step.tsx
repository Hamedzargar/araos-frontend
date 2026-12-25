"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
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
          <Input id="customer-national-id" dir="ltr" {...register("national_id")} />
        </FormField>

        <FormField
          label="کد سپیدار *"
          htmlFor="customer-sepidar-code"
          error={formState.errors.sepidar_code?.message}
        >
          <Input id="customer-sepidar-code" dir="ltr" {...register("sepidar_code")} />
        </FormField>

        <FormField label="کد اقتصادی" htmlFor="customer-economic-code">
          <Input id="customer-economic-code" dir="ltr" {...register("economic_code")} />
        </FormField>

        <FormField label="تعداد کارکنان" htmlFor="customer-employees">
          <Input
            id="customer-employees"
            type="number"
            dir="ltr"
            {...register("number_of_employees", { valueAsNumber: true })}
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
