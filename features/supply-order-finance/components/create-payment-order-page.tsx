// features/supply-order-finance/components/create-payment-order-page.tsx
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { Loader2, Minus, Plus } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { PriceInput } from "@/components/ui/price-input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice, getApiErrorMessage, toEnglishDigits } from "@/lib/utils";
import {
  useSupplyPaymentRequest,
  useSupplyPaymentRequestMutations,
} from "../hooks/use-supply-order-finance";
import type { SupplyPaymentMethod } from "../types";

interface OrderRow {
  amount: string;
  due_date: string;
}

const METHOD_OPTIONS = [
  { value: "bank_transfer", label: "انتقال بانکی" },
  { value: "check", label: "چک صیادی" },
];

export function CreatePaymentOrderPage({ requestId }: { requestId: number }) {
  const router = useRouter();
  const { data: request, isLoading } = useSupplyPaymentRequest(requestId);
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
    { amount: "", due_date: today },
  ]);
  const [notes, setNotes] = useState("");
  const [mismatchChecked, setMismatchChecked] = useState(false);
  const [mismatchType, setMismatchType] = useState("amount_mismatch");

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!request) return null;

  const defaultAmount =
    request.remaining_amount ??
    request.requested_amount ??
    request.document_amount ??
    request.system_amount ??
    0;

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
      { amount: "", due_date: today },
    ]);

  const removeRow = (index: number) => {
    setRows((current) =>
      current.length <= 1
        ? current
        : current.filter((_, rowIndex) => rowIndex !== index)
    );
  };

  const handleSubmit = () => {
    const orders = rows.map((row) => ({
      amount: Number(row.amount || defaultAmount),
      due_date: row.due_date,
      method,
      notes: notes || undefined,
      mismatch_type: mismatchChecked ? mismatchType : null,
      mismatch_acknowledged: mismatchChecked,
    }));

    if (orders.some((order) => order.amount < 1 || !order.due_date)) {
      toast.error("مبلغ و تاریخ پرداخت را کامل کنید.");
      return;
    }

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
        onError: (error) =>
          toast.error(
            getApiErrorMessage(error, "ثبت دستور پرداخت ناموفق بود.")
          ),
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

        <div className="flex items-center justify-end gap-2">
          <label className="cursor-pointer text-xs font-medium text-gray-800">
            مغایرت مبلغ ادعایی و فاکتور بررسی شد و مبلغ پرداخت با مسئولیت مدیر
            مالی ثبت می‌شود.
          </label>
          <input
            type="checkbox"
            checked={mismatchChecked}
            onChange={(event) => setMismatchChecked(event.target.checked)}
            className="h-4 w-4 cursor-pointer rounded border-gray-300 accent-black"
          />
        </div>

        <FormField label="انتخاب نوع مغایرت">
          <Select
            instanceId="payment-order-mismatch-type"
            options={[
              { value: "amount_mismatch", label: "مغایرت مبلغ" },
              { value: "other", label: "سایر" },
            ]}
            value={{
              value: mismatchType,
              label:
                mismatchType === "amount_mismatch"
                  ? "مغایرت مبلغ"
                  : "سایر",
            }}
            onChange={(option) =>
              setMismatchType(option?.value ?? "amount_mismatch")
            }
            isDisabled={!mismatchChecked}
          />
        </FormField>

        <FormField label="شرح پرداخت">
          <Textarea
            rows={5}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="توضیحات پرداخت"
          />
        </FormField>

        <div className="rounded-lg border border-gray-200 bg-[#f8f9fa] p-3 text-right text-xs text-gray-800">
          مبلغ قابل پرداخت: {formatPrice(defaultAmount)} تومان
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-gray-200 pt-4">
        <Button
          variant="default"
          onClick={handleSubmit}
          disabled={createOrders.isPending}
        >
          {createOrders.isPending
            ? "در حال ارسال..."
            : "ارسال درخواست به خزانه"}
        </Button>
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
      </div>
    </div>
  );
}
