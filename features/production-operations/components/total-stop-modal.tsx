"use client";

// features/production-operations/components/total-stop-modal.tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAdminPicker } from "@/features/users/hooks/use-users";
import { useProductionStopReasons } from "../hooks/use-production-operations";
import {
  totalStopSchema,
  type TotalStopFormValues,
} from "../schemas/production-operation.schema";

interface TotalStopModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: TotalStopFormValues) => void;
  isPending: boolean;
}

export function TotalStopModal({
  open,
  onClose,
  onSubmit,
  isPending,
}: TotalStopModalProps) {
  const { data: reasons = [] } = useProductionStopReasons();
  // sady: سقف ۱۰۰ به‌جای پیش‌فرض ۱۵
  const { data: adminsData } = useAdminPicker({ per_page: 100 });
  const {
    handleSubmit,
    reset,
    setValue,
    watch,
    register,
    formState: { errors },
  } = useForm<TotalStopFormValues>({
    resolver: zodResolver(totalStopSchema),
    defaultValues: { reason_id: 0, notes: "", referred_to: null },
  });

  useEffect(() => {
    if (open) reset({ reason_id: 0, notes: "", referred_to: null });
  }, [open, reset]);

  const reasonId = watch("reason_id");
  const referredTo = watch("referred_to");
  const reasonOptions = reasons.map((reason) => ({
    value: reason.id,
    label: reason.title,
  }));
  const adminOptions = (adminsData?.data ?? []).map((admin) => ({
    value: admin.id,
    label: admin.full_name,
  }));

  return (
    <Modal open={open} onClose={onClose} title="توقف کل تولید">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField label="علت توقف *" error={errors.reason_id?.message}>
          <Select
            instanceId="total-stop-reason"
            placeholder="انتخاب کنید..."
            options={reasonOptions}
            value={
              reasonOptions.find((option) => option.value === reasonId) ?? null
            }
            onChange={(option) =>
              setValue("reason_id", option ? Number(option.value) : 0, {
                shouldValidate: true,
              })
            }
          />
        </FormField>

        <FormField label="ارجاع به">
          <Select
            instanceId="total-stop-referred-to"
            isClearable
            placeholder="انتخاب کنید..."
            options={adminOptions}
            value={
              adminOptions.find((option) => option.value === referredTo) ?? null
            }
            onChange={(option) =>
              setValue("referred_to", option ? Number(option.value) : null)
            }
          />
        </FormField>

        <FormField label="توضیحات">
          <Textarea rows={3} placeholder="توضیحات..." {...register("notes")} />
        </FormField>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            انصراف
          </Button>
          <Button type="submit" variant="default" disabled={isPending}>
            {isPending ? "در حال ثبت..." : "ثبت توقف کل تولید"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
