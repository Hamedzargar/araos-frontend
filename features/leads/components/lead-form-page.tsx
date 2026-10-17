"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { AsyncSelect, Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import {
  INDUSTRIES,
  ORGANIZATIONAL_UNITS,
  SENIORITY_LEVELS,
} from "@/lib/enums";
import { leadCreateSchema, LeadCreateFormValues } from "../schemas/lead.schema";
import { LEAD_QUERY_KEYS, useLeadMutations } from "../hooks/use-leads";
import { leadService } from "../services/lead.service";
import { useInputSources } from "@/features/input-sources/hooks/use-input-sources";
import { useAdmins } from "@/features/users/hooks/use-users";
import { useCustomer } from "@/features/customers/hooks/use-customers";
import { customerService } from "@/features/customers/services/customer.service";

export function LeadFormPage({ customerId }: { customerId?: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { create } = useLeadMutations();
  const { data: sourcesData } = useInputSources({ per_page: 100 });
  const { data: customer } = useCustomer(customerId ?? 0);
  const sourceOptions = (sourcesData?.data ?? []).map((s) => ({
    value: s.id,
    label: s.name,
  }));
  const { data: adminsData } = useAdmins({ per_page: 1000 });
  const adminOptions = (adminsData?.data ?? []).map((admin) => ({
    value: admin.id,
    label: admin.full_name ?? admin.email ?? `#${admin.id}`,
  }));

  const form = useForm<LeadCreateFormValues>({
    resolver: zodResolver(leadCreateSchema),
    defaultValues: {
      full_name: "",
      customer_id: null,
      organization_name: "",
      organizational_unit: undefined,
      organizational_position: undefined,
      phone: "",
      email: "",
      input_source_id: 0,
      industry: "",
      initial_note: "",
      is_outbound: false,
      admin_id: null,
    },
  });
  const { register, control, handleSubmit, watch, setValue, formState } = form;
  const isOutbound = watch("is_outbound");
  const selectedCustomerId = watch("customer_id");

  const loadCustomerOptions = async (input: string) => {
    const term = input.trim();
    if (term.length < 3) return [];
    const res = await customerService.getList({ search: term, per_page: 20 });
    return (res.data ?? []).map((c) => ({ value: c.id, label: c.legal_name }));
  };

  // Preselect from the linked customer (ثبت لید جدید from the customer list).
  useEffect(() => {
    if (!customer) return;
    const relation =
      customer.relations?.find((r) => r.is_default) ?? customer.relations?.[0];
    form.reset({
      full_name: relation?.full_name ?? "",
      customer_id: customer.id,
      organization_name: customer.legal_name ?? "",
      organizational_unit: relation?.organizational_unit ?? undefined,
      organizational_position: relation?.organizational_position ?? undefined,
      phone: relation?.phone ?? "",
      email: relation?.email ?? "",
      input_source_id: 0,
      industry: customer.industry ?? "",
      initial_note: "",
      is_outbound: false,
      admin_id: null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer]);

  const onSubmit = handleSubmit((values) => {
    create.mutate(values, {
      onSuccess: async (lead) => {
        // The initial note is stored as a lead note (lead_stage = "lead").
        const note = values.initial_note?.trim();
        if (note && lead?.id) {
          await leadService
            .createNote(lead.id, { body: note, lead_stage: "lead" })
            .catch(() => undefined);
        }
        queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.all });
        toast.success("لید ثبت شد");
        router.push("/dashboard/marketing/leads");
      },
      onError: () => toast.error("خطا در ثبت لید"),
    });
  });

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="ثبت لید جدید"
        description="اطلاعات اولیه لید را وارد کنید"
      />

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="space-y-4 rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800">
                آیا لید تهاجمی است؟
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                لیدهای تهاجمی باید به یک کارشناس تخصیص داده شوند.
              </p>
            </div>
            <Toggle
              checked={isOutbound}
              onChange={(v) => {
                setValue("is_outbound", v, { shouldDirty: true });
                if (!v) setValue("admin_id", null, { shouldDirty: true });
              }}
              label={isOutbound ? "بله" : "خیر"}
            />
          </div>

          {isOutbound && (
            <FormField
              label="کارشناس *"
              error={formState.errors.admin_id?.message}
            >
              <Controller
                control={control}
                name="admin_id"
                render={({ field }) => (
                  <Select
                    instanceId="lead-admin"
                    isClearable
                    placeholder="انتخاب کارشناس..."
                    options={adminOptions}
                    value={
                      adminOptions.find((o) => o.value === field.value) ?? null
                    }
                    onChange={(opt) => field.onChange(opt?.value ?? null)}
                  />
                )}
              />
            </FormField>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-6 sm:grid-cols-2">
          <FormField
            label="نام و نام خانوادگی *"
            error={formState.errors.full_name?.message}
          >
            <Input {...register("full_name")} />
          </FormField>

          <FormField
            label="نام سازمان *"
            error={formState.errors.organization_name?.message}
          >
            <Controller
              control={control}
              name="organization_name"
              render={({ field }) => (
                <AsyncSelect
                  instanceId="lead-organization"
                  isClearable
                  placeholder="نام سازمان را جستجو یا وارد کنید..."
                  loadOptions={loadCustomerOptions}
                  value={
                    selectedCustomerId != null
                      ? { value: selectedCustomerId, label: field.value ?? "" }
                      : null
                  }
                  inputValue={selectedCustomerId != null ? "" : field.value ?? ""}
                  onInputChange={(val, action) => {
                    if (action === "input-change") {
                      field.onChange(val);
                      setValue("customer_id", null, { shouldDirty: true });
                    }
                  }}
                  onChange={(opt) => {
                    setValue("customer_id", opt ? Number(opt.value) : null, {
                      shouldDirty: true,
                    });
                    field.onChange(opt?.label ?? "");
                  }}
                />
              )}
            />
          </FormField>

          <FormField label="واحد سازمانی">
            <Controller
              control={control}
              name="organizational_unit"
              render={({ field }) => (
                <Select
                  instanceId="lead-org-unit"
                  isClearable
                  placeholder="انتخاب واحد..."
                  options={[...ORGANIZATIONAL_UNITS]}
                  value={
                    ORGANIZATIONAL_UNITS.find((o) => o.value === field.value) ??
                    null
                  }
                  onChange={(opt) => field.onChange(opt?.value ?? undefined)}
                />
              )}
            />
          </FormField>

          <FormField label="سمت سازمانی">
            <Controller
              control={control}
              name="organizational_position"
              render={({ field }) => (
                <Select
                  instanceId="lead-org-position"
                  isClearable
                  placeholder="انتخاب سمت..."
                  options={[...SENIORITY_LEVELS]}
                  value={
                    SENIORITY_LEVELS.find((o) => o.value === field.value) ?? null
                  }
                  onChange={(opt) => field.onChange(opt?.value ?? undefined)}
                />
              )}
            />
          </FormField>

          <FormField
            label="شماره تماس *"
            error={formState.errors.phone?.message}
          >
            <Input dir="ltr" {...register("phone")} />
          </FormField>

          <FormField label="ایمیل" error={formState.errors.email?.message}>
            <Input dir="ltr" {...register("email")} />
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

          <FormField
            label="حوزه کاری سازمان *"
            error={formState.errors.industry?.message}
          >
            <Controller
              control={control}
              name="industry"
              render={({ field }) => (
                <Select
                  instanceId="lead-industry"
                  isClearable
                  placeholder="انتخاب حوزه..."
                  options={[...INDUSTRIES]}
                  value={INDUSTRIES.find((o) => o.value === field.value) ?? null}
                  onChange={(opt) => field.onChange(opt?.value ?? "")}
                />
              )}
            />
          </FormField>
        </div>

        <div className="rounded-xl border border-gray-200 p-6">
          <FormField label="یادداشت اولیه">
            <Textarea
              rows={4}
              placeholder="یادداشت اولیه درباره لید..."
              {...register("initial_note")}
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
