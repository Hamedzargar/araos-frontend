// features/production-operations/components/stop-modal.tsx
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import {
  stopSchema,
  type StopFormValues,
} from "../schemas/production-operation.schema";

interface StopModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: StopFormValues) => void;
  isPending: boolean;
}

export function StopModal({
  open,
  onClose,
  onSubmit,
  isPending,
}: StopModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StopFormValues>({
    resolver: zodResolver(stopSchema),
    defaultValues: { reason: "" },
  });

  useEffect(() => {
    if (open) reset({ reason: "" });
  }, [open, reset]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ثبت توقف/مشکل"
      description="علت و توضیحات توقف را وارد کنید"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField label="علت توقف" error={errors.reason?.message}>
          <Textarea
            rows={4}
            placeholder="مثال: خرابی ابزار/تجهیزات"
            {...register("reason")}
          />
        </FormField>

        <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            انصراف
          </Button>
          <Button type="submit" variant="danger" disabled={isPending}>
            {isPending ? "در حال ثبت..." : "ثبت توقف"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
