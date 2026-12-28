"use client";

import { Controller, UseFormReturn, useFieldArray } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { useCities, useStates } from "../../hooks/use-customers";
import { FIELD_LIMITS, onlyDigits } from "@/lib/utils";
import type { CustomerFormValues } from "../../schemas/customer.schema";

function AddressRow({
  formMethods,
  index,
  onRemove,
}: {
  formMethods: UseFormReturn<CustomerFormValues>;
  index: number;
  onRemove: () => void;
}) {
  const { control, register, setValue, watch, formState } = formMethods;
  const stateId = watch(`addresses.${index}.state_id`);
  const { data: states } = useStates();
  const { data: cities } = useCities(stateId ?? undefined);

  const stateOptions = (states ?? []).map((s) => ({ value: s.id, label: s.name }));
  const cityOptions = (cities ?? []).map((c) => ({ value: c.id, label: c.name }));
  const errors = formState.errors.addresses?.[index];

  return (
    <div className="space-y-4 rounded-lg border border-gray-200 p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="عنوان آدرس *" error={errors?.address_name?.message}>
          <Input {...register(`addresses.${index}.address_name`)} />
        </FormField>

        <FormField label="استان *" error={errors?.state_id?.message}>
          <Controller
            control={control}
            name={`addresses.${index}.state_id`}
            render={({ field }) => (
              <Select
                instanceId={`addr-state-${index}`}
                isClearable
                placeholder="انتخاب استان..."
                options={stateOptions}
                value={stateOptions.find((o) => o.value === field.value) ?? null}
                onChange={(opt) => {
                  field.onChange(opt?.value ?? 0);
                  setValue(`addresses.${index}.city_id`, 0, { shouldDirty: true });
                }}
              />
            )}
          />
        </FormField>

        <FormField label="شهر *" error={errors?.city_id?.message}>
          <Controller
            control={control}
            name={`addresses.${index}.city_id`}
            render={({ field }) => (
              <Select
                instanceId={`addr-city-${index}`}
                isClearable
                placeholder="انتخاب شهر..."
                options={cityOptions}
                value={cityOptions.find((o) => o.value === field.value) ?? null}
                onChange={(opt) => field.onChange(opt?.value ?? 0)}
              />
            )}
          />
        </FormField>

        <FormField label="کد پستی *" error={errors?.postal_code?.message}>
          <Controller
            control={control}
            name={`addresses.${index}.postal_code`}
            render={({ field }) => (
              <Input
                dir="ltr"
                inputMode="numeric"
                maxLength={FIELD_LIMITS.postalCode}
                value={field.value ?? ""}
                onChange={(e) =>
                  field.onChange(onlyDigits(e.target.value, FIELD_LIMITS.postalCode))
                }
                onBlur={field.onBlur}
              />
            )}
          />
        </FormField>

        <FormField label="شماره تماس">
          <Controller
            control={control}
            name={`addresses.${index}.phone_number`}
            render={({ field }) => (
              <Input
                dir="ltr"
                inputMode="numeric"
                maxLength={FIELD_LIMITS.landline}
                value={field.value ?? ""}
                onChange={(e) =>
                  field.onChange(onlyDigits(e.target.value, FIELD_LIMITS.landline))
                }
                onBlur={field.onBlur}
              />
            )}
          />
        </FormField>
      </div>

      <FormField label="نشانی کامل *" error={errors?.address_detail?.message}>
        <Input {...register(`addresses.${index}.address_detail`)} />
      </FormField>

      <div className="flex items-center justify-between">
        <Toggle
          checked={watch(`addresses.${index}.is_default`) ?? false}
          onChange={(v) =>
            setValue(`addresses.${index}.is_default`, v, { shouldDirty: true })
          }
          label="آدرس پیش‌فرض"
        />
        <button
          type="button"
          onClick={onRemove}
          className="text-red-500 hover:text-red-700"
          aria-label="حذف آدرس"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function CustomerAddressesStep({
  formMethods,
}: {
  formMethods: UseFormReturn<CustomerFormValues>;
}) {
  const { control } = formMethods;
  const { fields, append, remove } = useFieldArray({ control, name: "addresses" });
  const arrayError = formMethods.formState.errors.addresses as
    | { root?: { message?: string }; message?: string }
    | undefined;
  const arrayErrorMessage = arrayError?.root?.message ?? arrayError?.message;

  return (
    <div className="space-y-4">
      {arrayErrorMessage && (
        <p className="text-sm text-red-500">{arrayErrorMessage}</p>
      )}

      {fields.length === 0 && (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          هنوز آدرسی اضافه نشده است.
        </p>
      )}

      {fields.map((field, index) => (
        <AddressRow
          key={field.id}
          formMethods={formMethods}
          index={index}
          onRemove={() => remove(index)}
        />
      ))}

      <Button
        type="button"
        variant="ghost"
        className="border border-gray-300"
        onClick={() =>
          append({
            address_name: "",
            state_id: 0,
            city_id: 0,
            address_detail: "",
            postal_code: "",
            phone_number: "",
            is_default: fields.length === 0,
          })
        }
      >
        <Plus className="h-4 w-4" />
        افزودن آدرس
      </Button>
    </div>
  );
}
