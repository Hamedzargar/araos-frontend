// features/credits/components/sale-credit-request-page.tsx
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { PriceInput } from "@/components/ui/price-input";
import { Textarea } from "@/components/ui/textarea";
import { usePreInvoice } from "@/features/pre-invoices/hooks/use-pre-invoices";
// sady: جزییات کامل محصول مثل صفحه عملیات (مودال «جزییات بیشتر»)
import { BundleDetailContent } from "@/features/bundles/components/bundle-detail";
import { useBundle } from "@/features/bundles/hooks/use-bundles";
import { getApiFieldErrors } from "@/lib/api-error";
import { formatPrice, getApiErrorMessage, toEnglishDigits } from "@/lib/utils";
import { useCreditMutations } from "../hooks/use-credits";
import { creditRemainingAmount } from "../lib/credit-remaining";
import {
  createCreditSchema,
  type CreateCreditFormValues,
} from "../schemas/credit.schema";
import { CreditProductInfo } from "./credit-product-info";

export function SaleCreditRequestPage({ invoiceId }: { invoiceId: number }) {
  const router = useRouter();
  const { data: invoice, isLoading } = usePreInvoice(invoiceId);
  // sady: واکشی دیتای کامل محصول (عکس، BOM، گالری و توضیحات) از /admin/bundles/{id}
  const bundleId = invoice?.items?.[0]?.bundle_id ?? 0;
  const { data: bundleDetail, isLoading: isBundleLoading } = useBundle(bundleId);
  const { requestCredit } = useCreditMutations();
  // sady: مودال «جزییات بیشتر» محصول
  const [detailsOpen, setDetailsOpen] = useState(false);

  const today = useMemo(
    () =>
      toEnglishDigits(
        new DateObject({ calendar: persian, locale: persian_fa }).format(
          "YYYY/MM/DD"
        )
      ),
    []
  );

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateCreditFormValues>({
    resolver: zodResolver(createCreditSchema),
    defaultValues: { requested_amount: "", due_date: "", sale_note: "" },
  });

  const back = () => router.push("/dashboard/sales/credits");

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!invoice) return null;

  const remaining = creditRemainingAmount(invoice);

  const submit = (values: CreateCreditFormValues) => {
    requestCredit.mutate(
      {
        invoiceId,
        payload: {
          requested_amount: Number(values.requested_amount),
          due_date: values.due_date,
          sale_note: values.sale_note || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("درخواست اعتبار ثبت شد.");
          router.push(`/dashboard/sales/credits/${invoiceId}`);
        },
        onError: (error) => {
          const fieldErrors = getApiFieldErrors(error);
          if (fieldErrors.requested_amount) {
            setError("requested_amount", {
              type: "server",
              message: fieldErrors.requested_amount,
            });
          }
          toast.error(
            getApiErrorMessage(error, "ثبت درخواست اعتبار ناموفق بود.")
          );
        },
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
        <h1 className="text-right text-xl font-bold text-gray-900">
          درخواست اعتبار جدید
        </h1>
        <p className="text-right text-xs text-gray-500">
          این درخواست برای تایید به مشتری ارسال می‌شود.
        </p>
      </div>

      <CreditProductInfo
        invoice={invoice}
        bundle={bundleDetail}
        onDetailsClick={bundleId ? () => setDetailsOpen(true) : undefined}
      />

      <form
        onSubmit={handleSubmit(submit)}
        className="flex flex-col gap-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            label="مبلغ اعتبار *"
            error={errors.requested_amount?.message}
            hint={
              <span className="text-xs text-gray-400">
                حداکثر: {formatPrice(remaining)} ریال
              </span>
            }
          >
            <Controller
              control={control}
              name="requested_amount"
              render={({ field }) => (
                <PriceInput
                  value={field.value}
                  onValueChange={field.onChange}
                  placeholder="مثال: ۳,۰۰۰,۰۰۰,۰۰۰ ریال"
                />
              )}
            />
          </FormField>

          <FormField label="تاریخ سررسید *" error={errors.due_date?.message}>
            <Controller
              control={control}
              name="due_date"
              render={({ field }) => (
                <DateField
                  value={field.value}
                  onChange={field.onChange}
                  minDate={today}
                  placeholder="مثال: ۱۴۰۵/۰۵/۲۳"
                />
              )}
            />
          </FormField>
        </div>

        <FormField
          label="یادداشت مدیر فروش"
          error={errors.sale_note?.message}
        >
          <Textarea
            rows={5}
            placeholder="توضیحات تکمیلی"
            {...register("sale_note")}
          />
        </FormField>

        <div className="flex items-center gap-3 border-t border-gray-200 pt-4">
          <Button
            type="button"
            variant="outline"
            className="border-gray-800 text-gray-900"
            onClick={back}
            disabled={requestCredit.isPending}
          >
            انصراف
          </Button>
          <Button
            type="submit"
            variant="default"
            disabled={requestCredit.isPending}
          >
            {requestCredit.isPending ? "در حال ثبت..." : "تایید"}
          </Button>
        </div>
      </form>

      {/* sady: مودال جزییات محصول با همان محتوای صفحه /dashboard/bundles/{id} */}
      <Modal
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title="جزییات محصول"
        size="full"
      >
        {isBundleLoading || !bundleDetail ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-main-500" />
          </div>
        ) : (
          <BundleDetailContent bundle={bundleDetail} />
        )}
      </Modal>
    </div>
  );
}
