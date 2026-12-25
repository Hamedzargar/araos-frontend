"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Controller, useForm } from "react-hook-form";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/ui/section-card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useLead } from "@/features/leads/hooks/use-leads";
import { LeadInfoSection } from "@/features/leads/components/lead-info-section";
import { LeadNotesFeed } from "@/features/leads/components/lead-notes-feed";
import { useMeetingSchedule, useSalesMutations } from "../hooks/use-sales";

const TIME_SLOTS = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];

interface ScheduleFormValues {
  suggested_date: string;
  suggested_time: string;
  customer_address: string;
}

export function MeetingSchedulingPage({ leadId }: { leadId: number }) {
  const router = useRouter();
  const { data: lead } = useLead(leadId);
  const { data: schedule, isLoading } = useMeetingSchedule(leadId);
  const { submitSchedule } = useSalesMutations(leadId);

  const form = useForm<ScheduleFormValues>({
    defaultValues: {
      suggested_date: "",
      suggested_time: "",
      customer_address: "",
    },
  });
  const { control, register, setValue, watch, handleSubmit } = form;
  const selectedTime = watch("suggested_time");

  useEffect(() => {
    if (!schedule) return;
    form.reset({
      suggested_date: schedule.suggested_date ?? "",
      suggested_time: schedule.suggested_time ?? "",
      customer_address: schedule.customer_address ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schedule]);

  const onSubmit = handleSubmit((values) => {
    submitSchedule.mutate(
      {
        suggested_date: values.suggested_date || null,
        suggested_time: values.suggested_time || null,
        customer_address: values.customer_address.trim() || null,
      },
      {
        onSuccess: () => {
          toast.success("زمان ثبت و به فروش ارسال شد");
          router.push("/dashboard/sales/meetings");
        },
        onError: () => toast.error("خطا در ثبت زمان"),
      }
    );
  });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="ثبت زمان شوروم / بازدید حضوری"
        description={lead?.organization_name ?? "زمان ملاقات را ثبت کنید"}
      />

      <form onSubmit={onSubmit} className="space-y-6">
        {lead && <LeadInfoSection lead={lead} />}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
        <SectionCard title="زمان پیشنهادی">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="تاریخ پیشنهادی مشتری">
              <Controller
                control={control}
                name="suggested_date"
                render={({ field }) => (
                  <DateField value={field.value} onChange={field.onChange} />
                )}
              />
            </FormField>
            <FormField label="ساعت پیشنهادی">
              <Input
                dir="ltr"
                placeholder="10:00"
                {...register("suggested_time")}
              />
            </FormField>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-xs text-gray-500">انتخاب سریع ساعت</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() =>
                    setValue("suggested_time", slot, { shouldDirty: true })
                  }
                  className={cn(
                    "rounded-lg border px-3 py-2 text-sm transition-colors",
                    selectedTime === slot
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-gray-200 text-gray-600 hover:border-gray-300"
                  )}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <FormField label="آدرس مشتری">
              <Textarea
                rows={3}
                placeholder="آدرس بازدید حضوری..."
                {...register("customer_address")}
              />
            </FormField>
          </div>
        </SectionCard>

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            disabled={submitSchedule.isPending}
          >
            {submitSchedule.isPending
              ? "در حال ثبت..."
              : "ثبت زمان و ارسال به فروش"}
          </Button>
        </div>
          </div>
          <LeadNotesFeed leadId={leadId} />
        </div>
      </form>
    </div>
  );
}
