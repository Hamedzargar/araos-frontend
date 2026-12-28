"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useInputSources } from "@/features/input-sources/hooks/use-input-sources";
import { useLeadOptionChoices } from "@/features/lead-options/hooks/use-lead-options";
import type { CustomerRelation } from "@/features/customers/types";
import {
  customerLeadCreateSchema,
  type CustomerLeadCreateFormValues,
} from "../schemas/customer-lead.schema";
import { PHONE_TYPES } from "../schemas/lead.schema";
import { useCustomerLeadMutations } from "../hooks/use-leads";
import { FIELD_LIMITS, onlyDigits } from "@/lib/utils";

const PHONE_TYPE_OPTIONS = [
  { value: PHONE_TYPES[0], label: "همراه" },
  { value: PHONE_TYPES[1], label: "ثابت" },
] as const;

export function CustomerLeadFormPage({
  customerId,
  customerName,
  unit,
  contact,
}: {
  customerId: number;
  customerName: string;
  unit: string;
  contact?: CustomerRelation | null;
}) {
  const router = useRouter();
  const { createCustomerLead } = useCustomerLeadMutations();
  const { data: sourcesData } = useInputSources({ per_page: 100 });
  const sourceOptions = (sourcesData?.data ?? []).map((s) => ({
    value: s.id,
    label: s.name,
  }));
  const unitOptions = useLeadOptionChoices("organizational_unit");
  const leadTypeOptions = useLeadOptionChoices("lead_type");
  const interactionTypeOptions = useLeadOptionChoices("interaction_type");

  const defaultPhone =
    contact?.phones?.find((p) => p.is_default) ?? contact?.phones?.[0];
  const fullNameLocked = Boolean(contact?.full_name?.trim());
  const phoneLocked = Boolean(
    contact?.phone?.trim() || defaultPhone?.number?.trim()
  );

  const form = useForm<CustomerLeadCreateFormValues>({
    resolver: zodResolver(customerLeadCreateSchema),
    defaultValues: {
      full_name: contact?.full_name ?? "",
      phone: contact?.phone ?? defaultPhone?.number ?? "",
      phone_type: defaultPhone?.type ?? PHONE_TYPES[0],
      phone_extension: defaultPhone?.extension ?? "",
      lead_type: "",
      interaction_type: "",
      other_values: {},
      input_source_id: 0,
      referrer_name: "",
      referrer_phone: "",
      other_channel_name: "",
      note: "",
    },
  });
  const { register, control, handleSubmit, watch, setValue, formState } = form;
  const phoneType = watch("phone_type");
  const selectedSourceId = watch("input_source_id");
  const selectedSource = (sourcesData?.data ?? []).find(
    (s) => s.id === selectedSourceId
  );

  const onSubmit = handleSubmit((values) => {
    if (selectedSource?.requires_referrer) {
      if (!values.referrer_name?.trim() || !values.referrer_phone?.trim()) {
        toast.error("نام و تلفن معرف برای این کانال الزامی است");
        return;
      }
    }
    if (
      selectedSource?.requires_other_name &&
      !values.other_channel_name?.trim()
    ) {
      toast.error("نام سایر کانال برای این کانال الزامی است");
      return;
    }

    const otherValues = Object.fromEntries(
      Object.entries(values.other_values ?? {}).filter(([, value]) =>
        value?.trim()
      )
    );
    createCustomerLead.mutate(
      {
        customerId,
        payload: {
          organizational_unit: unit,
          full_name: values.full_name,
          phone: values.phone || undefined,
          phone_type: values.phone_type,
          phone_extension:
            values.phone_type === "fixed"
              ? values.phone_extension || null
              : null,
          lead_type: values.lead_type,
          interaction_type: values.interaction_type,
          input_source_id: values.input_source_id,
          referrer_name: values.referrer_name || null,
          referrer_phone: values.referrer_phone || null,
          other_channel_name: values.other_channel_name || null,
          other_values: Object.keys(otherValues).length ? otherValues : null,
          note: values.note || null,
        },
      },
      {
        onSuccess: () => {
          toast.success("لید ثبت شد و به صف ارزیابی رفت");
          router.push("/dashboard/crm/customers");
        },
        onError: () => toast.error("خطا در ثبت لید"),
      }
    );
  });

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="افزودن لید"
        description="ثبت لید برای مشتری موجود"
      />

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-6 sm:grid-cols-2">
          <FormField label="شرکت">
            <Input value={customerName} disabled />
          </FormField>
          <FormField label="واحد سازمانی">
            <Input
              value={
                unitOptions.find((o) => o.value === unit)?.label ?? unit
              }
              disabled
            />
          </FormField>

          <FormField
            label="نام و نام خانوادگی رابط *"
            error={formState.errors.full_name?.message}
          >
            <Input {...register("full_name")} disabled={fullNameLocked} />
          </FormField>

          <FormField
            label="شماره تماس رابط"
            className="sm:col-span-2"
            error={
              formState.errors.phone?.message ||
              formState.errors.phone_extension?.message
            }
          >
            <div className="space-y-2">
              <Controller
                control={control}
                name="phone_type"
                render={({ field }) => (
                  <SegmentedControl
                    options={PHONE_TYPE_OPTIONS}
                    value={field.value}
                    disabled={phoneLocked}
                    onChange={(value) => {
                      field.onChange(value);
                      if (value !== "fixed") setValue("phone_extension", "");
                    }}
                  />
                )}
              />
              <Controller
                control={control}
                name="phone"
                render={({ field }) => (
                  <Input
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={FIELD_LIMITS.landline}
                    placeholder={
                      phoneType === "fixed" ? "شماره ثابت" : "شماره همراه"
                    }
                    disabled={phoneLocked}
                    value={field.value ?? ""}
                    onChange={(e) =>
                      field.onChange(
                        onlyDigits(e.target.value, FIELD_LIMITS.landline)
                      )
                    }
                    onBlur={field.onBlur}
                  />
                )}
              />
              {phoneType === "fixed" && (
                <Controller
                  control={control}
                  name="phone_extension"
                  render={({ field }) => (
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={FIELD_LIMITS.extension}
                      placeholder="داخلی (اختیاری)"
                      disabled={phoneLocked}
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          onlyDigits(e.target.value, FIELD_LIMITS.extension)
                        )
                      }
                      onBlur={field.onBlur}
                    />
                  )}
                />
              )}
            </div>
          </FormField>

          <FormField
            label="نوع لید *"
            error={formState.errors.lead_type?.message}
          >
            <Controller
              control={control}
              name="lead_type"
              render={({ field }) => (
                <>
                  <Select
                    instanceId="customer-lead-type"
                    isClearable
                    placeholder="انتخاب نوع..."
                    options={leadTypeOptions}
                    value={leadTypeOptions.find((o) => o.value === field.value) ?? null}
                    onChange={(opt) => {
                      field.onChange(opt?.value ?? "");
                      if (opt?.value !== "other") {
                        setValue("other_values.lead_type", "");
                      }
                    }}
                  />
                  {field.value === "other" && (
                    <Input
                      className="mt-2"
                      placeholder="نوع لید (سایر)"
                      value={watch("other_values")?.lead_type ?? ""}
                      onChange={(e) =>
                        setValue("other_values.lead_type", e.target.value, {
                          shouldDirty: true,
                        })
                      }
                    />
                  )}
                </>
              )}
            />
          </FormField>

          <FormField
            label="نوع تعامل *"
            error={formState.errors.interaction_type?.message}
          >
            <Controller
              control={control}
              name="interaction_type"
              render={({ field }) => (
                <>
                  <Select
                    instanceId="customer-lead-interaction"
                    isClearable
                    placeholder="انتخاب نوع تعامل..."
                    options={interactionTypeOptions}
                    value={
                      interactionTypeOptions.find((o) => o.value === field.value) ??
                      null
                    }
                    onChange={(opt) => {
                      field.onChange(opt?.value ?? "");
                      if (opt?.value !== "other") {
                        setValue("other_values.interaction_type", "");
                      }
                    }}
                  />
                  {field.value === "other" && (
                    <Input
                      className="mt-2"
                      placeholder="نوع تعامل (سایر)"
                      value={watch("other_values")?.interaction_type ?? ""}
                      onChange={(e) =>
                        setValue(
                          "other_values.interaction_type",
                          e.target.value,
                          { shouldDirty: true }
                        )
                      }
                    />
                  )}
                </>
              )}
            />
          </FormField>

          <FormField
            label="کانال ورودی *"
            error={formState.errors.input_source_id?.message}
          >
            <Controller
              control={control}
              name="input_source_id"
              render={({ field }) => (
                <Select
                  instanceId="customer-lead-source"
                  placeholder="انتخاب کانال..."
                  options={sourceOptions}
                  value={
                    sourceOptions.find((o) => o.value === field.value) ?? null
                  }
                  onChange={(opt) => field.onChange(opt?.value ?? 0)}
                />
              )}
            />
          </FormField>

          {selectedSource?.requires_referrer && (
            <>
              <FormField label="نام معرف *">
                <Input {...register("referrer_name")} />
              </FormField>
              <FormField label="شماره همراه معرف *">
                <Controller
                  control={control}
                  name="referrer_phone"
                  render={({ field }) => (
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={FIELD_LIMITS.mobile}
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          onlyDigits(e.target.value, FIELD_LIMITS.mobile)
                        )
                      }
                      onBlur={field.onBlur}
                    />
                  )}
                />
              </FormField>
            </>
          )}

          {selectedSource?.requires_other_name && (
            <FormField label="نام سایر کانال *">
              <Input {...register("other_channel_name")} />
            </FormField>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 p-6">
          <FormField label="یادداشت">
            <Textarea
              rows={4}
              placeholder="یادداشت درباره لید..."
              {...register("note")}
            />
          </FormField>
        </div>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push("/dashboard/crm/customers")}
          >
            انصراف
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={createCustomerLead.isPending}
          >
            {createCustomerLead.isPending ? "در حال ثبت..." : "ثبت لید"}
          </Button>
        </div>
      </form>
    </div>
  );
}
