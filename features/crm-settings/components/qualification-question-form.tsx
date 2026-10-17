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
  qualificationQuestionSchema,
  QualificationQuestionFormValues,
} from "../schemas/crm-settings.schema";
import { useCrmSettingsMutations } from "../hooks/use-crm-settings";
import type { QualificationQuestion } from "../types";

interface QualificationQuestionFormProps {
  initialData?: QualificationQuestion | null;
  onDone: () => void;
}

export function QualificationQuestionForm({
  initialData,
  onDone,
}: QualificationQuestionFormProps) {
  const { createQuestion, updateQuestion } = useCrmSettingsMutations();
  const form = useForm<QualificationQuestionFormValues>({
    resolver: zodResolver(qualificationQuestionSchema),
    defaultValues: {
      question: initialData?.question ?? "",
      description: initialData?.description ?? "",
      is_active: initialData?.is_active ?? true,
    },
  });
  const { register, setValue, watch, handleSubmit, formState } = form;
  const isPending = createQuestion.isPending || updateQuestion.isPending;

  const onSubmit = handleSubmit((values) => {
    const payload: QualificationQuestionFormValues = {
      ...values,
      description: values.description?.trim() || "",
    };
    const onSuccess = () => {
      toast.success("پرسش ذخیره شد");
      onDone();
    };
    const onError = () => toast.error("خطا در ذخیره پرسش");

    if (initialData) {
      updateQuestion.mutate(
        { id: initialData.id, payload },
        { onSuccess, onError }
      );
    } else {
      createQuestion.mutate(payload, { onSuccess, onError });
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormField
        label="متن پرسش *"
        htmlFor="crm-question"
        error={formState.errors.question?.message}
      >
        <Input
          id="crm-question"
          placeholder="مثلاً: از کیفیت محصول نهایی چقدر رضایت داشتید؟"
          {...register("question")}
        />
      </FormField>

      <FormField label="توضیحات" htmlFor="crm-question-description">
        <Textarea
          id="crm-question-description"
          rows={3}
          placeholder="توضیح تکمیلی (اختیاری)"
          {...register("description")}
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
