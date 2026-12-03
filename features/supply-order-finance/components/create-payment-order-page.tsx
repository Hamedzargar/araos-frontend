// features/supply-order-finance/components/create-payment-order-page.tsx
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { Loader2, Minus, Plus } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { PriceInput } from "@/components/ui/price-input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getApiFieldErrors } from "@/lib/api-error";
import {
  cn,
  formatPrice,
  getApiErrorMessage,
  toEnglishDigits,
} from "@/lib/utils";
import {
  useSupplyPaymentMismatchTypes,
  useSupplyPaymentRequest,
  useSupplyPaymentRequestMutations,
} from "../hooks/use-supply-order-finance";
import { useInvoiceFreeze } from "@/features/supply-orders/hooks/use-supply-order-freeze";
import type { SupplyPaymentMethod } from "../types";

interface OrderRow {
  amount: string;
  due_date: string;
  mismatch_type: string;
}

const METHOD_OPTIONS = [
  { value: "bank_transfer", label: "انتقال بانکی" },
  { value: "check", label: "چک صیادی" },
];

export function CreatePaymentOrderPage({ requestId }: { requestId: number }) {
  const router = useRouter();
  const { data: request, isLoading } = useSupplyPaymentRequest(requestId);
  const invoiceId = request?.supply_order?.invoice_number
    ? Number(request.supply_order.invoice_number)
    : 0;
  const { isFrozen } = useInvoiceFreeze(invoiceId);
  const { data: fetchedMismatchTypes = [] } = useSupplyPaymentMismatchTypes(
    request?.has_mismatch === true
  );
  const { createOrders } = useSupplyPaymentRequestMutations();
  const today = useMemo(
    () =>
      toEnglishDigits(
        new DateObject({ calendar: persian, locale: persian_fa }).format(
          "YYYY/MM/DD"
        )
      ),
    []
  );
  const [method, setMethod] = useState<SupplyPaymentMethod>("bank_transfer");
  const [rows, setRows] = useState<OrderRow[]>([
    { amount: "", due_date: today, mismatch_type: "" },
  ]);
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!request) return null;

  const canCreate = request.can_create_payment_orders !== false;
  const defaultAmount =
    request.requested_amount ??
    request.remaining_amount ??
    request.document_amount ??
    request.system_amount ??
    0;
  const hasMismatch = request.has_mismatch === true;
  const mismatchTypes = request.mismatch_types ?? fetchedMismatchTypes;

  const settlementMethod =
    request.supply_order?.settlement_method ?? request.settlement_method;
  const requestCap =
    settlementMethod === "credit"
      ? request.document_amount == null
        ? (request.system_amount ?? 0)
        : (request.requested_amount ?? 0)
      : (request.requested_amount ?? 0);
  const activeOrdersTotal = (request.payment_orders ?? [])
    .filter(
      (order) =>
        order.status !== "cancelled" &&
        order.status !== "rejected" &&
        order.is_rejected !== true
    )
    .reduce((sum, order) => sum + order.amount, 0);
  const newRowsTotal = rows.reduce(
    (sum, row) => sum + Number(row.amount || defaultAmount),
    0
  );
  const capExceeded = activeOrdersTotal + newRowsTotal > requestCap;

  const updateRow = (index: number, patch: Partial<OrderRow>) => {
    setRows((current) =>
      current.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...patch } : row
      )
    );
  };

  const addRow = () =>
    setRows((current) => [
      ...current,
      { amount: "", due_date: today, mismatch_type: "" },
    ]);

  const removeRow = (index: number) => {
    setRows((current) =>
      current.length <= 1
        ? current
        : current.filter((_, rowIndex) => rowIndex !== index)
    );
  };

  const handleSubmit = () => {
    if (hasMismatch && rows.some((row) => !row.mismatch_type)) {
      toast.error("نوع مغایرت را برای هر دستور پرداخت انتخاب کنید.");
      return;
    }

    if (capExceeded) {
      toast.error(
        "مجموع دستورهای پرداخت نمی‌تواند بیشتر از سقف درخواست باشد."
      );
      return;
    }

    const orders = rows.map((row) => ({
      amount: Number(row.amount || defaultAmount),
      due_date: row.due_date,
      method,
      notes: notes || undefined,
      ...(hasMismatch
        ? {
            mismatch_type: row.mismatch_type,
            mismatch_acknowledged: true,
          }
        : {}),
    }));

    if (orders.some((order) => order.amount < 1 || !order.due_date)) {
      toast.error("مبلغ و تاریخ پرداخت را کامل کنید.");
      return;
    }

    setFormError(null);
    createOrders.mutate(
      {
        requestId,
        payload: { orders },
      },
      {
        onSuccess: () => {
          toast.success("دستور پرداخت به خزانه ارسال شد.");
          router.push("/dashboard/finance/supply-order-payment-orders");
        },
        onError: (error) => {
          const fieldErrors = getApiFieldErrors(error);
          setFormError(fieldErrors.payment_request ?? null);
          toast.error(
            getApiErrorMessage(error, "ثبت دستور پرداخت ناموفق بود.")
          );
        },
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="border-b border-gray-200 pb-5">
        <h1 className="text-right text-xl font-bold text-gray-900">
          دستور پرداخت به خزانه
        </h1>
      </div>

      {!canCreate && (
        <Alert tone="danger" title="امکان ثبت دستور پرداخت وجود ندارد">
          این درخواست قابل پرداخت نیست (سفارش لغو شده یا سفارش تکمیلی رایگان
          است).
        </Alert>
      )}

      {formError && (
        <Alert tone="danger" title="خطا در ثبت دستور پرداخت">
          {formError}
        </Alert>
      )}

      <div className="flex flex-col gap-6 rounded-xl border border-gray-200 p-6">
        <FormField label="روش اجرای پرداخت توسط خزانه *">
          <Select
            instanceId="payment-order-method"
            options={METHOD_OPTIONS}
            value={
              METHOD_OPTIONS.find((option) => option.value === method) ?? null
            }
            onChange={(option) =>
              setMethod(
                (option?.value as SupplyPaymentMethod) ?? "bank_transfer"
              )
            }
          />
        </FormField>

        {method === "bank_transfer" ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField label="مبلغ قابل پرداخت *">
              <PriceInput
                value={rows[0]?.amount || String(defaultAmount)}
                onValueChange={(value) => updateRow(0, { amount: value })}
                placeholder="مبلغ قابل پرداخت"
              />
            </FormField>
            <FormField label="تاریخ پرداخت خزانه *">
              <DateField
                value={rows[0]?.due_date ?? today}
                onChange={(value) => updateRow(0, { due_date: value })}
              />
            </FormField>
            {hasMismatch && (
              <FormField label="نوع مغایرت *">
                <Select
                  instanceId="payment-order-mismatch-0"
                  placeholder="انتخاب نوع مغایرت..."
                  options={mismatchTypes}
                  value={
                    mismatchTypes.find(
                      (option) => option.value === rows[0]?.mismatch_type
                    ) ?? null
                  }
                  onChange={(option) =>
                    updateRow(0, {
                      mismatch_type: (option?.value as string) ?? "",
                    })
                  }
                />
              </FormField>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {rows.map((row, index) => (
              <div
                key={index}
                className="flex flex-col gap-4 rounded-xl border border-gray-200 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800">
                    چک {index + 1}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => removeRow(index)}
                    disabled={rows.length <= 1}
                    aria-label="حذف چک"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <FormField label="مبلغ چک">
                    <PriceInput
                      value={row.amount}
                      onValueChange={(value) =>
                        updateRow(index, { amount: value })
                      }
                      placeholder="مبلغ چک"
                    />
                  </FormField>
                  <FormField label="تاریخ پرداخت چک *">
                    <DateField
                      value={row.due_date}
                      onChange={(value) =>
                        updateRow(index, { due_date: value })
                      }
                    />
                  </FormField>
                  {hasMismatch && (
                    <FormField label="نوع مغایرت *">
                      <Select
                        instanceId={`payment-order-mismatch-${index}`}
                        placeholder="انتخاب نوع مغایرت..."
                        options={mismatchTypes}
                        value={
                          mismatchTypes.find(
                            (option) => option.value === row.mismatch_type
                          ) ?? null
                        }
                        onChange={(option) =>
                          updateRow(index, {
                            mismatch_type: (option?.value as string) ?? "",
                          })
                        }
                      />
                    </FormField>
                  )}
                </div>
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              className="self-start"
              onClick={addRow}
            >
              <Plus className="h-4 w-4" />
              افزودن چک
            </Button>
          </div>
        )}

        <FormField label="شرح پرداخت">
          <Textarea
            rows={5}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="توضیحات پرداخت"
          />
        </FormField>

        <div
          className={cn(
            "rounded-lg border p-3 text-right text-xs",
            capExceeded
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-gray-200 bg-[#f8f9fa] text-gray-800"
          )}
        >
          <div>
            سقف دستورهای پرداخت: {formatPrice(requestCap)} ریال — باقی‌مانده:{" "}
            {formatPrice(Math.max(0, requestCap - activeOrdersTotal))} ریال
          </div>
          {capExceeded && (
            <div className="mt-1 font-semibold">
              مجموع دستورهای جدید از سقف بیشتر است.
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-gray-200 pt-4">
        <Button
          variant="outline"
          className="border-gray-800 text-gray-900"
          onClick={() =>
            router.push(
              `/dashboard/finance/supply-order-payment-requests/${requestId}`
            )
          }
          disabled={createOrders.isPending}
        >
          انصراف
        </Button>
        <Button
          variant="default"
          onClick={handleSubmit}
          disabled={createOrders.isPending || capExceeded || !canCreate || isFrozen}
        >
          {createOrders.isPending
            ? "در حال ارسال..."
            : "ارسال درخواست به خزانه"}
        </Button>
      </div>
    </div>
  );
}
