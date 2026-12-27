"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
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
import { Toggle } from "@/components/ui/toggle";
import {
  leadCreateSchema,
  LeadCreateFormValues,
  PHONE_TYPES,
} from "../schemas/lead.schema";
import { LEAD_QUERY_KEYS, useLeadMutations } from "../hooks/use-leads";
import { useInputSources } from "@/features/input-sources/hooks/use-input-sources";
import { useLeadOptionChoices } from "@/features/lead-options/hooks/use-lead-options";
import { FIELD_LIMITS, onlyDigits } from "@/lib/utils";

const PHONE_TYPE_OPTIONS = [
  { value: PHONE_TYPES[0], label: "همراه" },
  { value: PHONE_TYPES[1], label: "ثابت" },
] as const;

interface AdditionalPhone {
  type: "phone" | "fixed";
  number: string;
  extension: string;
}

export function LeadFormPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { create } = useLeadMutations();
  const { data: sourcesData } = useInputSources({ per_page: 100 });
  const sourceOptions = (sourcesData?.data ?? []).map((s) => ({
    value: s.id,
    label: s.name,
  }));
  const unitOptions = useLeadOptionChoices("organizational_unit");
  const leadTypeOptions = useLeadOptionChoices("lead_type");
  const interactionTypeOptions = useLeadOptionChoices("interaction_type");

  const form = useForm<LeadCreateFormValues>({
    resolver: zodResolver(leadCreateSchema),
    defaultValues: {
      trade_name: "",
      organizational_unit: "",
      full_name: "",
      phone_type: PHONE_TYPES[0],
      phone: "",
      phone_extension: "",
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
  const selectedSourceId = watch("input_source_id");
  const phoneType = watch("phone_type");
  const selectedSource = (sourcesData?.data ?? []).find(
    (s) => s.id === selectedSourceId
  );

  const [showAdditionalPhones, setShowAdditionalPhones] = useState(false);
  const [additionalPhones, setAdditionalPhones] = useState<AdditionalPhone[]>(
    []
  );
  const [additionalPhoneErrors, setAdditionalPhoneErrors] = useState<
    Record<string, string>
  >({});

  const clearAdditionalPhoneError = (key: string) =>
    setAdditionalPhoneErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  const onSubmit = handleSubmit((values) => {
    if (selectedSource?.requires_referrer) {
      if (!values.referrer_name?.trim() || !values.referrer_phone?.trim()) {
        toast.error("نام و تلفن معرف برای این کانال الزامی است");
        return;
      }
    }
    if (selectedSource?.requires_other_name && !values.other_channel_name?.trim()) {
      toast.error("نام سایر کانال برای این کانال الزامی است");
      return;
    }

    const phoneErrors: Record<string, string> = {};
    additionalPhones.forEach((row, index) => {
      if (!row.number.trim()) {
        phoneErrors[`phones.${index}.number`] = "شماره الزامی است";
      }
    });
    if (Object.keys(phoneErrors).length > 0) {
      setAdditionalPhoneErrors(phoneErrors);
      return;
    }
    setAdditionalPhoneErrors({});

    create.mutate(
      {
        ...values,
        phones: additionalPhones.map((p) => ({
          type: p.type,
          number: p.number.trim(),
          extension: p.type === "fixed" ? p.extension : "",
        })),
      },
      {
        onSuccess: (lead) => {
          queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.all });
          toast.success("لید ثبت شد");
          router.push(
            lead?.is_second_lead
              ? "/dashboard/crm/leads"
              : "/dashboard/marketing/leads"
          );
        },
        onError: () => toast.error("خطا در ثبت لید"),
      }
    );
  });

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="ثبت لید جدید"
        description="اطلاعات اولیه لید را وارد کنید"
      />

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-6 sm:grid-cols-2">
          <FormField
            label="نام تجاری *"
            error={formState.errors.trade_name?.message}
          >
            <Input {...register("trade_name")} />
          </FormField>

          <FormField
            label="واحد سازمانی *"
            error={formState.errors.organizational_unit?.message}
          >
            <Controller
              control={control}
              name="organizational_unit"
              render={({ field }) => (
                <>
                  <Select
                    instanceId="lead-org-unit"
                    isClearable
                    placeholder="انتخاب واحد..."
                    options={unitOptions}
                    value={
                      unitOptions.find((o) => o.value === field.value) ??
                      null
                    }
                    onChange={(opt) => {
                      field.onChange(opt?.value ?? "");
                      if (opt?.value !== "other") {
                        setValue("other_values.organizational_unit", "");
                      }
                    }}
                  />
                  {field.value === "other" && (
                    <Input
                      className="mt-2"
                      placeholder="واحد سازمانی (سایر)"
                      value={watch("other_values")?.organizational_unit ?? ""}
                      onChange={(e) =>
                        setValue(
                          "other_values.organizational_unit",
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
            label="نام و نام خانوادگی رابط *"
            error={formState.errors.full_name?.message}
          >
            <Input {...register("full_name")} />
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

              <div className="space-y-3 rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <Toggle
                    checked={showAdditionalPhones}
                    onChange={setShowAdditionalPhones}
                    label="شماره‌های تماس اضافی"
                  />
                  {showAdditionalPhones && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setAdditionalPhones((rows) => [
                          ...rows,
                          { type: "phone", number: "", extension: "" },
                        ])
                      }
                    >
                      افزودن شماره
                    </Button>
                  )}
                </div>

                {showAdditionalPhones &&
                  (additionalPhones.length === 0 ? (
                    <p className="text-xs text-gray-500">
                      شماره اضافی ثبت نشده است.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {additionalPhones.map((row, index) => (
                        <div
                          key={index}
                          className="grid grid-cols-1 gap-2 sm:grid-cols-[auto_1fr_1fr_auto] sm:items-center"
                        >
                          <SegmentedControl
                            options={PHONE_TYPE_OPTIONS}
                            value={row.type}
                            onChange={(value) =>
                              setAdditionalPhones((rows) =>
                                rows.map((r, i) =>
                                  i === index
                                    ? {
                                        ...r,
                                        type: value,
                                        extension:
                                          value === "fixed" ? r.extension : "",
                                      }
                                    : r
                                )
                              )
                            }
                          />
                          <Input
                            dir="ltr"
                            inputMode="numeric"
                            maxLength={
                              row.type === "fixed"
                                ? FIELD_LIMITS.landline
                                : FIELD_LIMITS.mobile
                            }
                            placeholder={
                              row.type === "fixed"
                                ? "شماره ثابت"
                                : "شماره همراه"
                            }
                            value={row.number}
                            onChange={(e) => {
                              const maxLength =
                                row.type === "fixed"
                                  ? FIELD_LIMITS.landline
                                  : FIELD_LIMITS.mobile;
                              setAdditionalPhones((rows) =>
                                rows.map((r, i) =>
                                  i === index
                                    ? {
                                        ...r,
                                        number: onlyDigits(
                                          e.target.value,
                                          maxLength
                                        ),
                                      }
                                    : r
                                )
                              );
                              clearAdditionalPhoneError(
                                `phones.${index}.number`
                              );
                            }}
                          />
                          {row.type === "fixed" ? (
                            <Input
                              dir="ltr"
                              inputMode="numeric"
                              maxLength={FIELD_LIMITS.extension}
                              placeholder="داخلی (اختیاری)"
                              value={row.extension}
                              onChange={(e) =>
                                setAdditionalPhones((rows) =>
                                  rows.map((r, i) =>
                                    i === index
                                      ? {
                                          ...r,
                                          extension: onlyDigits(
                                            e.target.value,
                                            FIELD_LIMITS.extension
                                          ),
                                        }
                                      : r
                                  )
                                )
                              }
                            />
                          ) : (
                            <div />
                          )}
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() =>
                              setAdditionalPhones((rows) =>
                                rows.filter((_, i) => i !== index)
                              )
                            }
                          >
                            حذف
                          </Button>
                          {additionalPhoneErrors[`phones.${index}.number`] && (
                            <p className="text-xs text-red-500 sm:col-span-4">
                              {additionalPhoneErrors[`phones.${index}.number`]}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
              </div>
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
                    instanceId="lead-type"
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
                    instanceId="lead-interaction"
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
                  instanceId="lead-source"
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
            onClick={() => router.push("/dashboard/marketing/leads")}
          >
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={create.isPending}>
            {create.isPending ? "در حال ثبت..." : "ثبت لید"}
          </Button>
        </div>
      </form>
    </div>
  );
}
