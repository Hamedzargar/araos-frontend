"use client";

import { Controller, UseFormReturn, useFieldArray } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { useLeadOptionChoices } from "@/features/lead-options/hooks/use-lead-options";
import { FIELD_LIMITS, onlyDigits } from "@/lib/utils";
import type { CustomerFormValues } from "../../schemas/customer.schema";

function RelationRow({
  formMethods,
  index,
  onRemove,
}: {
  formMethods: UseFormReturn<CustomerFormValues>;
  index: number;
  onRemove: () => void;
}) {
  const { control, register, setValue, watch, formState } = formMethods;
  const errors = formState.errors.relations?.[index];
  const unitOptions = useLeadOptionChoices("organizational_unit");
  const positionOptions = useLeadOptionChoices("organizational_position");

  return (
    <div className="space-y-4 rounded-lg border border-gray-200 p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="نام و نام خانوادگی *" error={errors?.full_name?.message}>
          <Input {...register(`relations.${index}.full_name`)} />
        </FormField>

        <FormField label="تلفن *" error={errors?.phone?.message}>
          <Controller
            control={control}
            name={`relations.${index}.phone`}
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

        <FormField label="ایمیل" error={errors?.email?.message}>
          <Input dir="ltr" {...register(`relations.${index}.email`)} />
        </FormField>

        <FormField
          label="واحد سازمانی *"
          error={errors?.organizational_unit?.message}
        >
              <Controller
                control={control}
                name={`relations.${index}.organizational_unit`}
                render={({ field }) => (
                  <>
                    <Select
                      instanceId={`rel-unit-${index}`}
                      isClearable
                      placeholder="انتخاب واحد..."
                      options={unitOptions}
                      value={
                        unitOptions.find((o) => o.value === field.value) ?? null
                      }
                      onChange={(opt) => {
                        field.onChange(opt?.value ?? "");
                        if (opt?.value !== "other") {
                          setValue("other_values.organizational_unit", "", {
                            shouldDirty: true,
                          });
                        }
                      }}
                    />
                    {field.value === "other" && (
                      <Input
                        className="mt-2"
                        placeholder="واحد سازمانی (سایر)"
                        value={
                          watch("other_values")?.organizational_unit ?? ""
                        }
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
          label="سمت سازمانی *"
          error={errors?.organizational_position?.message}
        >
              <Controller
                control={control}
                name={`relations.${index}.organizational_position`}
                render={({ field }) => (
                  <>
                    <Select
                      instanceId={`rel-position-${index}`}
                      isClearable
                      placeholder="انتخاب سطح..."
                      options={positionOptions}
                      value={
                        positionOptions.find((o) => o.value === field.value) ??
                        null
                      }
                      onChange={(opt) => {
                        field.onChange(opt?.value ?? "");
                        if (opt?.value !== "other") {
                          setValue(
                            "other_values.organizational_position",
                            "",
                            { shouldDirty: true }
                          );
                        }
                      }}
                    />
                    {field.value === "other" && (
                      <Input
                        className="mt-2"
                        placeholder="سمت سازمانی (سایر)"
                        value={
                          watch("other_values")?.organizational_position ?? ""
                        }
                        onChange={(e) =>
                          setValue(
                            "other_values.organizational_position",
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
      </div>

      <FormField label="توضیحات رابطه">
        <Textarea
          rows={2}
          placeholder="توضیحات تکمیلی..."
          {...register(`relations.${index}.relationship_description`)}
        />
      </FormField>

      <div className="flex items-center justify-between">
        <Toggle
          checked={watch(`relations.${index}.is_default`) ?? false}
          onChange={(v) =>
            setValue(`relations.${index}.is_default`, v, { shouldDirty: true })
          }
          label="رابط پیش‌فرض"
        />
        <button
          type="button"
          onClick={onRemove}
          className="text-red-500 hover:text-red-700"
          aria-label="حذف رابطه"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function CustomerRelationsStep({
  formMethods,
}: {
  formMethods: UseFormReturn<CustomerFormValues>;
}) {
  const { control } = formMethods;
  const { fields, append, remove } = useFieldArray({ control, name: "relations" });
  const arrayError = formMethods.formState.errors.relations as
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
          هنوز رابطه‌ای اضافه نشده است.
        </p>
      )}

      {fields.map((field, index) => (
        <RelationRow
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
            full_name: "",
            phone: "",
            email: "",
            organizational_unit: "",
            organizational_position: "",
            is_default: fields.length === 0,
            relationship_description: "",
          })
        }
      >
        <Plus className="h-4 w-4" />
        افزودن رابطه
      </Button>
    </div>
  );
}
