"use client";

import { UseFormReturn } from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import { SupplierFormValues } from "../../schemas/supplier.schema";
import type { SupplierPhone } from "../../types/supplier.types";
import { PhonesEditor } from "../phones-editor";
import { SupplierDocumentsEditor } from "./documents-step";

interface ProfileStepProps {
  formMethods: UseFormReturn<SupplierFormValues>;
  disabled?: boolean;
}

/** Profile-only fields shown in the full edit form (email, registration, phones, documents, active). */
export function ProfileStep({ formMethods, disabled = false }: ProfileStepProps) {
  const { register, watch, setValue, formState } = formMethods;
  const { errors } = formState;
  const phones = watch("phones") ?? [];
  const documents = watch("documents") ?? [];
  const isActive = watch("is_active");

  const handlePhonesChange = (next: SupplierPhone[]) => {
    setValue("phones", next, { shouldDirty: true, shouldValidate: true });
    const defaultPhone = next.find((phone) => phone.is_default) ?? next[0];
    if (defaultPhone) {
      setValue("contact_mobile", defaultPhone.number, { shouldDirty: true });
    }
  };

  const phonesError =
    errors.phones?.message ??
    (errors.phones as { root?: { message?: string } } | undefined)?.root
      ?.message ??
    (phones.length === 0 ? errors.contact_mobile?.message : undefined);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="ایمیل" htmlFor="supplier-email" error={errors.email?.message}>
          <Input
            id="supplier-email"
            dir="ltr"
            placeholder="name@example.com"
            {...register("email")}
          />
        </FormField>
        <FormField
          label="شماره ثبت"
          htmlFor="supplier-registration"
          error={errors.registration_number?.message}
        >
          <Input
            id="supplier-registration"
            dir="ltr"
            placeholder="مثلاً: ۴۹۵۰"
            {...register("registration_number")}
          />
        </FormField>
      </div>

      <div className="space-y-3 rounded-lg border border-gray-200 p-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">شماره‌های تماس</h3>
          <p className="mt-0.5 text-xs text-gray-500">
            شماره پیش‌فرض به‌عنوان شماره همراه رابط استفاده می‌شود.
          </p>
        </div>
        <PhonesEditor
          value={phones}
          onChange={handlePhonesChange}
          error={phonesError}
          disabled={disabled}
        />
      </div>

      <div className="space-y-3 rounded-lg border border-gray-200 p-4">
        <h3 className="text-sm font-semibold text-gray-900">مدارک</h3>
        <SupplierDocumentsEditor
          value={documents}
          onChange={(next) =>
            setValue("documents", next, { shouldDirty: true })
          }
          disabled={disabled}
        />
      </div>

      <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
        <div>
          <p className="text-sm font-medium text-gray-900">فعال</p>
          <p className="text-xs text-gray-500">
            تأمین‌کننده غیرفعال در فهرست قیمت‌گذاری‌های خرید نمایش داده نمی‌شود.
          </p>
        </div>
        <Toggle
          checked={isActive}
          disabled={disabled}
          onChange={(checked) =>
            setValue("is_active", checked, { shouldDirty: true })
          }
        />
      </div>
    </div>
  );
}
