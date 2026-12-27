// features/credits/components/sale-credit-customer-confirmation-page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageIcon, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { InfoTile } from "@/components/ui/info-tile";
import { Input } from "@/components/ui/input";
import { MediaImage } from "@/components/ui/media-image";
import { Select } from "@/components/ui/select";
import { useCustomer } from "@/features/customers/hooks/use-customers";
import { usePreInvoice } from "@/features/pre-invoices/hooks/use-pre-invoices";
import { FIELD_LIMITS, formatPrice, getApiErrorMessage, onlyDigits } from "@/lib/utils";
import { useCredit, useCreditMutations } from "../hooks/use-credits";
import {
  customerConfirmSchema,
  type CustomerConfirmFormValues,
} from "../schemas/credit.schema";

const SEND_METHODS = [{ value: "sms", label: "پیامک" }];

export function SaleCreditCustomerConfirmationPage({
  invoiceId,
}: {
  invoiceId: number;
}) {
  const router = useRouter();
  const { data: invoice, isLoading: invoiceLoading } = usePreInvoice(invoiceId);
  const creditId =
    invoice?.credit?.id ?? invoice?.credits?.[0]?.id ?? 0;
  const { data: credit, isLoading: creditLoading } = useCredit(creditId);
  const customerId = invoice?.customer?.id ?? 0;
  const { data: customer, isLoading: customerLoading } = useCustomer(customerId);
  const { confirmCustomer } = useCreditMutations();
  const [sendMethod, setSendMethod] = useState("sms");

  const defaultRelation = customer?.relations?.[0];
  const defaultAddress = customer?.addresses?.[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomerConfirmFormValues>({
    resolver: zodResolver(customerConfirmSchema),
    defaultValues: { customer_name: "", customer_phone: "" },
  });

  useEffect(() => {
    if (!credit && !defaultRelation) return;
    reset({
      customer_name:
        credit?.customer_name ?? defaultRelation?.full_name ?? "",
      customer_phone:
        credit?.customer_phone ?? defaultRelation?.phone ?? "",
    });
  }, [credit, defaultRelation, reset]);

  const back = () => router.push(`/dashboard/sales/credits/${invoiceId}`);

  if (invoiceLoading || creditLoading || customerLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!invoice) return null;

  if (!credit) {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <p className="text-sm text-gray-500">
          درخواست اعتباری برای این سفارش ثبت نشده است.
        </p>
        <Button variant="outline" onClick={back}>
          بازگشت
        </Button>
      </div>
    );
  }

  const submit = (values: CustomerConfirmFormValues) => {
    confirmCustomer.mutate(
      { creditId: credit.id, payload: values },
      {
        onSuccess: () => {
          toast.success("فرم تایید برای مشتری ارسال شد.");
          back();
        },
        onError: (error) =>
          toast.error(
            getApiErrorMessage(error, "ارسال فرم تایید ناموفق بود.")
          ),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
        <h1 className="text-right text-xl font-bold text-gray-900">
          ارسال فرم تایید برای مشتری
        </h1>
        <p className="text-right text-xs text-gray-500">
          این فرم برای تایید به مشتری ارسال می‌شود.
        </p>
      </div>

      {/* Customer info */}
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
          >
            چاپ
          </Button>
          <h2 className="text-base font-bold text-gray-900">
            فرم تایید اعتبار مشتری
          </h2>
        </div>

        <h3 className="text-right text-sm font-bold text-gray-900">
          {customer?.legal_name ?? invoice.customer?.legal_name ?? "—"}
        </h3>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <InfoTile
            label="آدرس"
            value={
              defaultAddress?.address_detail ?? "—"
            }
            className="rounded-lg border border-gray-200 bg-white p-3"
          />
          <InfoTile
            label="شماره تماس شرکت"
            value={
              <span className="font-mono" dir="ltr">
                {defaultAddress?.phone_number ?? "—"}
              </span>
            }
            className="rounded-lg border border-gray-200 bg-white p-3"
          />
          <InfoTile
            label="کد اقتصادی"
            value={
              <span className="font-mono" dir="ltr">
                {customer?.economic_code ?? "—"}
              </span>
            }
            className="rounded-lg border border-gray-200 bg-white p-3"
          />
          <InfoTile
            label="نام و نام خانوادگی رابط شرکت"
            value={defaultRelation?.full_name ?? "—"}
            className="rounded-lg border border-gray-200 bg-white p-3"
          />
          <InfoTile
            label="سمت سازمانی"
            value={defaultRelation?.organizational_position ?? "—"}
            className="rounded-lg border border-gray-200 bg-white p-3"
          />
          <InfoTile
            label="شماره تماس مستقیم"
            value={
              <span className="font-mono" dir="ltr">
                {defaultRelation?.phone ?? "—"}
              </span>
            }
            className="rounded-lg border border-gray-200 bg-white p-3"
          />
        </div>
      </div>

      {/* Order details */}
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
        <h3 className="border-b border-gray-100 pb-3 text-right text-sm font-bold text-gray-900">
          مشخصات سفارش
        </h3>
        <div className="flex flex-col gap-4">
          {invoice.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0 md:flex-row md:items-center"
            >
              <div className="flex items-center gap-3">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-[#f1f3f5] text-gray-400">
                  {item.bundle?.featured_image ? (
                    <MediaImage
                      src={item.bundle.featured_image}
                      alt={item.bundle.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-5 w-5" />
                  )}
                </div>
                <div className="text-right">
                  <h4 className="mb-1 text-sm font-bold text-gray-900">
                    {item.bundle?.name ?? "—"}
                  </h4>
                  <p className="text-[10px] text-gray-500">
                    {item.bundle?.description ?? "—"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 text-xs text-gray-600 md:justify-end">
                <div>
                  تعداد:{" "}
                  <span className="font-bold text-gray-900">
                    {formatPrice(item.quantity)} عدد
                  </span>
                </div>
                <div>
                  قیمت پایه:{" "}
                  <span className="font-bold text-gray-900">
                    {formatPrice(item.unit_price)} ریال
                  </span>
                </div>
                <div>
                  قیمت مجموع:{" "}
                  <span className="font-bold text-gray-900">
                    {formatPrice(item.line_total)} ریال
                  </span>
                </div>
                <div>
                  تاریخ تحویل:{" "}
                  <span className="font-bold text-gray-900">
                    {item.delivery_date ?? "—"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Financial terms */}
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
        <h3 className="border-b border-gray-100 pb-3 text-right text-sm font-bold text-gray-900">
          فاکتور و شرایط مالی
        </h3>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <InfoTile
            label="شماره پیش‌فاکتور"
            value={invoice.pre_invoice_code}
            className="rounded-lg border border-gray-200 bg-white p-3"
          />
          <InfoTile
            label="کل مبلغ سفارش"
            value={`${formatPrice(invoice.total)} ریال`}
            className="rounded-lg border border-gray-200 bg-white p-3"
          />
          <InfoTile
            label="مبلغ اعتبار"
            value={`${formatPrice(credit.requested_amount)} ریال`}
            className="rounded-lg border border-gray-200 bg-white p-3"
          />
          <InfoTile
            label="تاریخ سررسید"
            value={credit.due_date}
            className="rounded-lg border border-gray-200 bg-white p-3"
          />
        </div>

        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-center text-xs">
            <thead>
              <tr className="border-b border-gray-200 bg-[#f8f9fa] text-gray-700">
                <th className="whitespace-nowrap p-3 text-right font-bold">
                  محصول
                </th>
                <th className="whitespace-nowrap p-3 font-bold">تعداد</th>
                <th className="whitespace-nowrap p-3 font-bold">مبلغ واحد</th>
                <th className="whitespace-nowrap p-3 font-bold">مبلغ کل</th>
              </tr>
            </thead>
            <tbody className="text-gray-600">
              {invoice.items.map((item) => (
                <tr key={item.id} className="border-b border-gray-100">
                  <td className="p-3 text-right font-medium text-gray-800">
                    {item.bundle?.name ?? "—"}
                  </td>
                  <td className="p-3">{formatPrice(item.quantity)}</td>
                  <td className="p-3">
                    {formatPrice(item.unit_price)} ریال
                  </td>
                  <td className="p-3 font-bold text-gray-900">
                    {formatPrice(item.line_total)} ریال
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#f8f9fa] text-gray-800">
                <td colSpan={3} className="p-3 text-left text-xs font-bold">
                  مالیات و عوارض
                </td>
                <td className="p-3 font-bold">
                  {formatPrice(invoice.tax_amount)} ریال
                </td>
              </tr>
              <tr className="bg-[#f8f9fa] text-gray-800">
                <td colSpan={3} className="p-3 text-left text-xs font-bold">
                  مبلغ نهایی
                </td>
                <td className="p-3 font-bold text-gray-900">
                  {formatPrice(invoice.total)} ریال
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <span className="text-left text-[10px] text-gray-500">
          تمام مبالغ به ریال هستند
        </span>
      </div>

      {/* Notes and signatures */}
      <div className="flex flex-col gap-6 rounded-xl border border-gray-200 p-5">
        <div>
          <h4 className="mb-3 text-right text-sm font-bold text-gray-900">
            توضیحات
          </h4>
          <div className="flex flex-col gap-2 text-right text-[11px] leading-relaxed text-gray-700">
            <p>
              این فاکتور در سه نسخه تهیه شده که دو نسخه آن با مهر و امضای
              خریدار به شرکت عودت داده می‌شود.
            </p>
            <p>
              پس از صدور فاکتور تغییر مبلغ فاکتور امکان‌پذیر نمی‌باشد. لازم به
              ذکر است ۷۰ درصد مبلغ کل فاکتور به عنوان پیش‌پرداخت جهت ثبت سفارش
              باید واریز شود و ۳۰ درصد مابقی روز تحویل کالا تسویه گردد.
            </p>
            <p>
              محل تحویل کالا درب انبار مرکزی شرکت واقع در خیابان شوش می‌باشد.
            </p>
            <p>
              خریدار می‌تواند یک نماینده به محل تحویل کالا (درب انبار مرکزی
              شرکت) فرستاده و کالا را پیش از ارسال رویت نماید.
            </p>
          </div>
        </div>

        <div className="h-px w-full bg-gray-200" />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="flex h-full flex-col justify-end gap-8">
            <div className="ml-auto w-3/4 border-b border-gray-400" />
            <span className="text-left text-xs font-bold text-gray-800">
              مهر و امضای مشتری
            </span>
          </div>
          <div className="flex flex-col items-start justify-between">
            <div className="mb-4 flex flex-col items-center">
              <span className="text-xs font-bold text-gray-800">آراهنر</span>
              <span className="mt-1 text-[10px] text-gray-500">
                شماره ثبت: ۶۱۳۰۳۶
              </span>
            </div>
            <div className="mr-auto mt-4 w-3/4 border-b border-gray-400" />
            <span className="mt-1 w-full text-right text-xs font-bold text-gray-800">
              مهر و امضای فروشنده
            </span>
          </div>
        </div>
      </div>

      {/* Receiver info */}
      <form
        onSubmit={handleSubmit(submit)}
        className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5"
      >
        <h3 className="border-b border-gray-100 pb-3 text-right text-sm font-bold text-gray-900">
          اطلاعات دریافت‌کننده
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            label="نام دریافت‌کننده"
            error={errors.customer_name?.message}
          >
            <Input {...register("customer_name")} />
          </FormField>

          <FormField label="روش ارسال">
            <Select
              instanceId="credit-send-method"
              options={SEND_METHODS}
              value={
                SEND_METHODS.find((option) => option.value === sendMethod) ??
                null
              }
              onChange={(option) =>
                setSendMethod(option?.value ?? "sms")
              }
            />
          </FormField>

          <FormField
            label="شماره همراه"
            error={errors.customer_phone?.message}
            className="md:col-span-2"
          >
            <Input
              dir="ltr"
              inputMode="numeric"
              maxLength={FIELD_LIMITS.mobile}
              className="font-mono"
              {...register("customer_phone", {
                setValueAs: (value) =>
                  onlyDigits(String(value ?? ""), FIELD_LIMITS.mobile),
              })}
            />
          </FormField>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="border-gray-800 text-gray-900"
            onClick={back}
            disabled={confirmCustomer.isPending}
          >
            انصراف
          </Button>
          <Button
            type="submit"
            variant="default"
            disabled={confirmCustomer.isPending}
          >
            {confirmCustomer.isPending
              ? "در حال ارسال..."
              : "ارسال فرم تایید برای مشتری"}
          </Button>
        </div>
      </form>
    </div>
  );
}
