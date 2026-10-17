"use client";

import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import {
  PERSIAN_WEEKDAYS,
  SHOWROOM_RULE_BEHAVIORS,
  type ShowroomRule,
  type ShowroomRuleBehavior,
} from "../types";
import { useShowroomSettingsMutations } from "../hooks/use-showroom-settings";

interface RuleFormValues {
  title: string;
  start_date: string;
  end_date: string;
  weekday: string;
  start_time: string;
  end_time: string;
  behavior: string;
  priority: string;
  is_active: boolean;
}

interface RuleFormProps {
  initialData?: ShowroomRule | null;
  onDone: () => void;
}

export function RuleForm({ initialData, onDone }: RuleFormProps) {
  const { createRule, updateRule } = useShowroomSettingsMutations();
  const form = useForm<RuleFormValues>({
    defaultValues: {
      title: initialData?.title ?? "",
      start_date: initialData?.start_date ?? "",
      end_date: initialData?.end_date ?? "",
      weekday: initialData?.weekday != null ? String(initialData.weekday) : "",
      start_time: initialData?.start_time ?? "",
      end_time: initialData?.end_time ?? "",
      behavior: initialData?.behavior ?? "closed",
      priority: initialData?.priority != null ? String(initialData.priority) : "",
      is_active: initialData?.is_active ?? true,
    },
  });
  const { register, setValue, watch, handleSubmit } = form;
  const isPending = createRule.isPending || updateRule.isPending;

  const onSubmit = handleSubmit((values) => {
    if (!values.start_date) {
      toast.error("تاریخ شروع الزامی است");
      return;
    }
    const payload = {
      title: values.title.trim() || null,
      start_date: values.start_date,
      end_date: values.end_date || null,
      weekday: values.weekday === "" ? null : Number(values.weekday),
      start_time: values.start_time || null,
      end_time: values.end_time || null,
      behavior: values.behavior as ShowroomRuleBehavior,
      priority: values.priority === "" ? null : Number(values.priority),
      is_active: values.is_active,
    };
    const onSuccess = () => {
      toast.success("قاعده ذخیره شد");
      onDone();
    };
    const onError = () => toast.error("خطا در ذخیره قاعده");

    if (initialData) {
      updateRule.mutate({ id: initialData.id, payload }, { onSuccess, onError });
    } else {
      createRule.mutate(payload, { onSuccess, onError });
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormField label="عنوان">
        <Input placeholder="مثلاً: تعطیلات نوروز" {...register("title")} />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="تاریخ شروع *">
          <DateField
            value={watch("start_date")}
            onChange={(v) => setValue("start_date", v, { shouldDirty: true })}
          />
        </FormField>
        <FormField label="تاریخ پایان">
          <DateField
            value={watch("end_date")}
            onChange={(v) => setValue("end_date", v, { shouldDirty: true })}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="روز هفته (اختیاری)">
          <Select
            instanceId="rule-weekday"
            isClearable
            placeholder="هر روز"
            options={PERSIAN_WEEKDAYS.map((label, value) => ({ value, label }))}
            value={
              PERSIAN_WEEKDAYS.map((label, value) => ({ value, label })).find(
                (o) => String(o.value) === watch("weekday")
              ) ?? null
            }
            onChange={(opt) =>
              setValue("weekday", opt ? String(opt.value) : "", {
                shouldDirty: true,
              })
            }
          />
        </FormField>
        <FormField label="رفتار *">
          <Select
            instanceId="rule-behavior"
            options={[...SHOWROOM_RULE_BEHAVIORS]}
            value={
              SHOWROOM_RULE_BEHAVIORS.find(
                (o) => o.value === watch("behavior")
              ) ?? null
            }
            onChange={(opt) =>
              setValue("behavior", opt?.value ?? "closed", { shouldDirty: true })
            }
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="از ساعت (اختیاری)">
          <Input dir="ltr" placeholder="12:00" {...register("start_time")} />
        </FormField>
        <FormField label="تا ساعت (اختیاری)">
          <Input dir="ltr" placeholder="13:00" {...register("end_time")} />
        </FormField>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
        <span className="text-sm text-gray-700">فعال</span>
        <Toggle
          checked={watch("is_active")}
          onChange={(v) => setValue("is_active", v, { shouldDirty: true })}
          label={watch("is_active") ? "بله" : "خیر"}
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
