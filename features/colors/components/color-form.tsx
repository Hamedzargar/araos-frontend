"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  colorFormSchema,
  ColorFormValues,
  HEX_COLOR_REGEX,
} from "../schemas/color.schema";
import type { Color } from "../types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Toggle } from "@/components/ui/toggle";

interface ColorFormProps {
  initialData?: Color | null;
  onSubmit: (values: ColorFormValues) => void;
  isLoading?: boolean;
}

const DEFAULT_HEX = "#000000";

export function ColorForm({
  initialData,
  onSubmit,
  isLoading = false,
}: ColorFormProps) {
  const form = useForm<ColorFormValues>({
    resolver: zodResolver(colorFormSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      hex: initialData?.hex ?? DEFAULT_HEX,
      is_active: initialData?.is_active ?? true,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name ?? "",
        hex: initialData.hex ?? DEFAULT_HEX,
        is_active: initialData.is_active ?? true,
      });
    }
  }, [initialData, form]);

  const hex = form.watch("hex");
  const validHex = HEX_COLOR_REGEX.test(hex);

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="max-w-xl space-y-4"
      noValidate
    >
      <FormField
        label="نام رنگ"
        htmlFor="color-name"
        error={form.formState.errors.name?.message}
      >
        <Input
          id="color-name"
          placeholder="مثال: قرمز"
          {...form.register("name")}
        />
      </FormField>

      <FormField
        label="کد رنگ"
        htmlFor="color-hex"
        error={form.formState.errors.hex?.message}
        hint={<span className="text-xs text-zinc-500">قالب: #RRGGBB</span>}
      >
        <div className="flex items-center gap-3">
          <span
            className="h-10 w-10 shrink-0 rounded-lg border border-zinc-200"
            style={validHex ? { backgroundColor: hex } : undefined}
          />
          <Input
            id="color-hex"
            dir="ltr"
            placeholder="#FF0000"
            {...form.register("hex")}
          />
          <input
            type="color"
            aria-label="انتخاب رنگ"
            value={validHex ? hex : DEFAULT_HEX}
            onChange={(event) =>
              form.setValue("hex", event.target.value.toUpperCase(), {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            className="h-10 w-10 shrink-0 cursor-pointer rounded-lg border border-zinc-200 bg-white p-1"
          />
        </div>
      </FormField>

      <Controller
        control={form.control}
        name="is_active"
        render={({ field }) => (
          <Toggle
            checked={field.value}
            onChange={field.onChange}
            label="فعال"
          />
        )}
      />

      <Button className="flex mr-auto" type="submit" variant="primary" disabled={isLoading}>
        {isLoading ? "در حال ذخیره‌سازی..." : initialData ? "بروزرسانی" : "ایجاد"}
      </Button>
    </form>
  );
}