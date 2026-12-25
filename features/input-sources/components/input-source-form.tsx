"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import {
  inputSourceSchema,
  InputSourceFormValues,
} from "../schemas/input-source.schema";
import { useInputSourceMutations } from "../hooks/use-input-sources";
import type { InputSource } from "../types";

interface InputSourceFormProps {
  initialData?: InputSource | null;
  onDone: () => void;
}

export function InputSourceForm({ initialData, onDone }: InputSourceFormProps) {
  const { create, update } = useInputSourceMutations();
  const form = useForm<InputSourceFormValues>({
    resolver: zodResolver(inputSourceSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      is_active: initialData?.is_active ?? true,
      score: initialData?.score ?? null,
    },
  });
  const { register, setValue, watch, handleSubmit, formState } = form;
  const isPending = create.isPending || update.isPending;

  const onSubmit = handleSubmit((values) => {
    const payload: InputSourceFormValues = {
      ...values,
      description: values.description?.trim() || "",
    };
    const onSuccess = () => {
      toast.success("کانال ذخیره شد");
      onDone();
    };
    const onError = () => toast.error("خطا در ذخیره کانال");

    if (initialData) {
      update.mutate({ id: initialData.id, payload }, { onSuccess, onError });
    } else {
      create.mutate(payload, { onSuccess, onError });
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormField
        label="نام کانال *"
        htmlFor="input-source-name"
        error={formState.errors.name?.message}
      >
        <Input id="input-source-name" {...register("name")} />
      </FormField>

      <FormField label="توضیحات" htmlFor="input-source-description">
        <Textarea
          id="input-source-description"
          rows={3}
          placeholder="توضیح کانال ورودی..."
          {...register("description")}
        />
      </FormField>

      <FormField
        label="امتیاز (۰ تا ۱۰)"
        htmlFor="input-source-score"
        error={formState.errors.score?.message}
      >
        <Input
          id="input-source-score"
          type="number"
          dir="ltr"
          min={0}
          max={10}
          value={watch("score") == null ? "" : String(watch("score"))}
          onChange={(e) =>
            setValue(
              "score",
              e.target.value === "" ? null : Number(e.target.value),
              { shouldDirty: true }
            )
          }
        />
      </FormField>

      <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
        <span className="text-sm text-gray-700">وضعیت</span>
        <Toggle
          checked={watch("is_active")}
          onChange={(v) => setValue("is_active", v, { shouldDirty: true })}
          label={watch("is_active") ? "فعال" : "غیرفعال"}
        />
      </div>

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
        <Button type="button" variant="ghost" onClick={onDone}>
          انصراف
        </Button>
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "در حال ذخیره..." : "ذخیره"}
        </Button>
      </div>
    </form>
  );
}
