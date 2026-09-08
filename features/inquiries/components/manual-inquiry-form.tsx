"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";
import { useInquiryMutations } from "../hooks/use-inquiries";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";

interface ManualInquiryFormProps {
  productOptions: { value: number; label: string }[];
  onDone: () => void;
}

export function ManualInquiryForm({ productOptions, onDone }: ManualInquiryFormProps) {
  const { createManualInquiry } = useInquiryMutations();
  const [productId, setProductId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    if (!productId) {
      toast.error("یک محصول انتخاب کنید");
      return;
    }
    createManualInquiry.mutate(
      { product_id: productId, notes: notes || undefined },
      {
        onSuccess: () => {
          toast.success("استعلام دستی ایجاد شد — برای همه تأمین‌کننده‌های تخصیص‌یافته ارسال شد");
          onDone();
        },
        onError: () => toast.error("خطایی رخ داد. دوباره تلاش کنید."),
      }
    );
  };

  return (
    <div className="space-y-4 rounded-lg border border-main-200 bg-main-50 p-4 dark:border-main-900/40 dark:bg-main-950/20">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">ایجاد استعلام دستی</h3>
      <p className="text-xs text-gray-500">
        استعلام دستی به مدت ۲۴ ساعت معتبر بوده و برای همه تأمین‌کننده‌های تخصیص‌یافته به محصول ارسال می‌شود.
      </p>

      <FormField label="محصول" htmlFor="manual-product">
        <Select
          instanceId="manual-product"
          placeholder="انتخاب محصول..."
          noOptionsMessage={() => "نتیجه‌ای یافت نشد"}
          options={productOptions}
          value={productOptions.find((o) => o.value === productId) ?? null}
          onChange={(opt) => setProductId(opt?.value ?? null)}
          classNames={{
            control: () =>
              "text-sm !bg-white dark:!bg-zinc-800 !border-gray-300 dark:!border-zinc-700 !rounded-md",
            menu: () => "dark:!bg-zinc-800 border dark:!border-zinc-700 z-20",
            option: ({ isFocused, isSelected }: { isFocused: boolean; isSelected: boolean }) =>
              isSelected
                ? "!bg-blue-600 !text-white"
                : isFocused
                  ? "!bg-blue-50 dark:!bg-zinc-700 !text-gray-900 dark:!text-white"
                  : "!text-gray-900 dark:!text-white",
            singleValue: () => "dark:!text-white",
          }}
        />
      </FormField>

      <FormField label="یادداشت" htmlFor="manual-notes">
        <Textarea
          id="manual-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="توضیحات استعلام..."
        />
      </FormField>

      <div className="flex gap-2">
        <Button
          type="button"
          variant="primary"
          onClick={handleSubmit}
          disabled={createManualInquiry.isPending}
        >
          {createManualInquiry.isPending ? "در حال ایجاد..." : "ایجاد استعلام"}
        </Button>
        <Button type="button" variant="ghost" onClick={onDone}>
          انصراف
        </Button>
      </div>
    </div>
  );
}