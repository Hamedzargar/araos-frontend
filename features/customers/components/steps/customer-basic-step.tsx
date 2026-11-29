"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { INDUSTRIES } from "@/lib/enums";
import type {
  CustomerBasicValues,
  CustomerFormValues,
} from "../../schemas/customer.schema";

export function CustomerBasicFields({
  formMethods,
}: {
  formMethods: UseFormReturn<CustomerBasicValues>;
}) {
  const { register, control, formState } = formMethods;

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
                options={[...INDUSTRIES]}
                value={INDUSTRIES.find((o) => o.value === field.value) ?? null}
                onChange={(opt) => field.onChange(opt?.value ?? undefined)}
              />
            )}
          />
        </FormField>

        <FormField label="حوزه کاری سازمان" htmlFor="customer-work-area">
          <Input
            id="customer-work-area"
            placeholder="حوزه کاری سازمان..."
            {...register("organization_work_area")}
          />
        </FormField>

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
      </div>
    </div>
  );
}

export function CustomerBasicStep({
  formMethods,
}: {
  formMethods: UseFormReturn<CustomerFormValues>;
}) {
  return (
    <CustomerBasicFields
      formMethods={formMethods as unknown as UseFormReturn<CustomerBasicValues>}
    />
  );
}
