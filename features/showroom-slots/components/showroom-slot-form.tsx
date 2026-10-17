"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SHOWROOM_SLOT_STATUSES } from "@/lib/enums";
import {
  showroomSlotSchema,
  ShowroomSlotFormValues,
} from "../schemas/showroom-slot.schema";
import { useShowroomSlotMutations } from "../hooks/use-showroom-slots";
import type { ShowroomSlot } from "../types";

interface ShowroomSlotFormProps {
  initialData?: ShowroomSlot | null;
  onDone: () => void;
}

export function ShowroomSlotForm({
  initialData,
  onDone,
}: ShowroomSlotFormProps) {
  const { create, update } = useShowroomSlotMutations();
  const form = useForm<ShowroomSlotFormValues>({
    resolver: zodResolver(showroomSlotSchema),
    defaultValues: {
      date: initialData?.date ?? "",
      start_time: initialData?.start_time ?? "",
      end_time: initialData?.end_time ?? "",
      status: initialData?.status ?? "available",
    },
  });
  const { control, register, handleSubmit, formState } = form;
  const isPending = create.isPending || update.isPending;

  const onSubmit = handleSubmit((values) => {
    const onSuccess = () => {
      toast.success("اسلات ذخیره شد");
      onDone();
    };
    const onError = () => toast.error("خطا در ذخیره اسلات");

    if (initialData) {
      update.mutate({ id: initialData.id, payload: values }, { onSuccess, onError });
    } else {
      create.mutate(values, { onSuccess, onError });
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormField label="تاریخ *" error={formState.errors.date?.message}>
        <Controller
          control={control}
          name="date"
          render={({ field }) => (
            <DateField value={field.value} onChange={field.onChange} />
          )}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-4">
        <FormField
          label="ساعت شروع *"
          error={formState.errors.start_time?.message}
        >
          <Input dir="ltr" placeholder="09:00" {...register("start_time")} />
        </FormField>
        <FormField
          label="ساعت پایان *"
          error={formState.errors.end_time?.message}
        >
          <Input dir="ltr" placeholder="10:00" {...register("end_time")} />
        </FormField>
      </div>

      <FormField label="وضعیت *" error={formState.errors.status?.message}>
        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <Select
              instanceId="slot-status"
              options={[...SHOWROOM_SLOT_STATUSES]}
              value={
                SHOWROOM_SLOT_STATUSES.find((o) => o.value === field.value) ??
                null
              }
              onChange={(opt) => field.onChange(opt?.value ?? "available")}
            />
          )}
        />
      </FormField>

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
