"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Select from "react-select";
import { z } from "zod";
import { onlyDigits } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Toggle } from "@/components/ui/toggle";
import { selectClassNames, getSelectMenuPortalTarget } from "@/components/ui/react-select-styles";
import { ReferenceRow } from "../types";

export interface ReferenceOption {
  value: number;
  label: string;
}

export interface ReferenceField {
  name: string;
  label: string;
  type?: "text" | "email" | "number" | "select" | "boolean";
  placeholder?: string;
  dir?: "rtl" | "ltr";
  optional?: boolean;
  /** Hide from the table (still rendered in the form). */
  hidden?: boolean;
  /** Default value for `type: "boolean"` fields when creating. */
  defaultValue?: boolean;
  // sady: محدودیت طول/عدد برای فیلدهای متنی
  maxLength?: number;
  inputMode?: "numeric" | "text";
  digitsOnly?: boolean;
}

interface ReferenceFormProps {
  fields: ReferenceField[];
  initialData?: ReferenceRow | null;
  onSubmit: (values: Record<string, unknown>) => void;
  isLoading?: boolean;
  /** Options for `type: "select"` fields, keyed by field name. */
  selectOptions?: Record<string, ReferenceOption[]>;
}

function buildSchema(fields: ReferenceField[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  fields.forEach((f) => {
    if (f.type === "select") {
      shape[f.name] = z.number().nullable().optional();
    } else if (f.type === "boolean") {
      shape[f.name] = z.boolean().optional();
    } else {
      shape[f.name] = f.optional
        ? z.string().optional()
        : z.string().min(1, `${f.label} الزامی است`);
    }
  });
  return z.object(shape);
}

type Values = Record<string, unknown>;

function buildDefaults(
  fields: ReferenceField[],
  row: ReferenceRow | null | undefined
): Values {
  const out: Values = {};
  const record = (row ?? {}) as Record<string, unknown>;
  fields.forEach((f) => {
    const v = record[f.name];
    if (f.type === "select") {
      out[f.name] = typeof v === "number" ? v : null;
    } else if (f.type === "boolean") {
      out[f.name] = typeof v === "boolean" ? v : (f.defaultValue ?? false);
    } else {
      out[f.name] = typeof v === "string" ? v : "";
    }
  });
  return out;
}

export function ReferenceForm({
  fields,
  initialData,
  onSubmit,
  isLoading = false,
  selectOptions,
}: ReferenceFormProps) {
  const schema = buildSchema(fields);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: buildDefaults(fields, initialData),
  });

  useEffect(() => {
    if (initialData) {
      form.reset(buildDefaults(fields, initialData));
    }
  }, [initialData, form, fields]);

  const handleSubmit = (values: Record<string, unknown>) => onSubmit(values);

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="max-w-xl space-y-4" noValidate>
      {fields.map((f) => (
        <FormField
          key={f.name}
          label={f.label}
          htmlFor={`reference-${f.name}`}
          error={form.formState.errors[f.name]?.message}
        >
          {f.type === "select" ? (
            <Controller
              control={form.control}
              name={f.name}
              render={({ field: { onChange, value } }) => (
                <Select
                  instanceId={`reference-select-${f.name}`}
                  isClearable
                  placeholder={f.placeholder ?? "انتخاب..."}
                  noOptionsMessage={() => "نتیجه‌ای یافت نشد"}
                  options={selectOptions?.[f.name] ?? []}
                  value={
                    selectOptions?.[f.name]?.find((o) => o.value === value) ??
                    null
                  }
                  onChange={(opt) => onChange(opt ? opt.value : null)}
                  classNames={selectClassNames}
                  menuPortalTarget={getSelectMenuPortalTarget()}
                />
              )}
            />
          ) : f.type === "boolean" ? (
            <Controller
              control={form.control}
              name={f.name}
              render={({ field: { onChange, value } }) => (
                <Toggle checked={Boolean(value)} onChange={onChange} />
              )}
            />
          ) : (
            <Input
              id={`reference-${f.name}`}
              type={f.type === "number" ? "number" : "text"}
              dir={f.dir}
              inputMode={f.inputMode}
              maxLength={f.maxLength}
              placeholder={f.placeholder}
              {...form.register(f.name, {
                setValueAs: (value) =>
                  f.digitsOnly
                    ? onlyDigits(
                        String(value ?? ""),
                        f.maxLength
                      )
                    : value,
              })}
            />
          )}
        </FormField>
      ))}

      <Button type="submit" variant="primary" disabled={isLoading}>
        {isLoading ? "در حال ذخیره‌سازی..." : initialData ? "بروزرسانی" : "ایجاد"}
      </Button>
    </form>
  );
}