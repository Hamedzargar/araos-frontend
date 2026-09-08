"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Ban } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { useInquiry, useInquiryMutations } from "../hooks/use-inquiries";
import {
  INQUIRY_STATUS_LABELS,
  INQUIRY_SUPPLIER_STATUS_LABELS,
  InquirySupplier,
} from "../types";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

function statusClass(status: string) {
  switch (status) {
    case "pending":
      return "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
    case "submitted":
      return "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300";
    case "declined":
      return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";
    case "cancelled":
    case "expired":
      return "bg-gray-100 text-gray-600 dark:bg-zinc-700 dark:text-gray-300";
    default:
      return "bg-gray-100 text-gray-600 dark:bg-zinc-700 dark:text-gray-300";
  }
}

function SupplierRow({ supplier, onSubmitted }: { supplier: InquirySupplier; onSubmitted: () => void }) {
  const { submitInquirySupplier } = useInquiryMutations();
  const [editing, setEditing] = useState(false);
  const [price, setPrice] = useState("");
  const [leadTime, setLeadTime] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    submitInquirySupplier.mutate(
      {
        id: supplier.id,
        payload: {
          price: Number(price),
          lead_time_days: Number(leadTime),
          notes: notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("پاسخ استعلام ثبت شد");
          setEditing(false);
          onSubmitted();
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      }
    );
  };

  const canSubmit = supplier.status === "pending";

  return (
    <div className="rounded-md border border-gray-200 p-3 dark:border-zinc-700">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-medium text-gray-900 dark:text-white">
          {supplier.supplier?.name ?? `تأمین‌کننده #${supplier.supplier_id}`}
        </span>
        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusClass(supplier.status)}`}>
          {INQUIRY_SUPPLIER_STATUS_LABELS[supplier.status]}
        </span>
        {supplier.price != null && (
          <span className="text-sm text-gray-700 dark:text-gray-200">
            {Number(supplier.price).toLocaleString()} — {supplier.lead_time_days} روز
          </span>
        )}
        {canSubmit && (
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="ml-auto rounded bg-main-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-main-700"
          >
            ثبت پاسخ
          </button>
        )}
      </div>

      {editing && (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">قیمت</label>
            <input
              type="number"
              step="0.01"
              dir="ltr"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">زمان تحویل (روز)</label>
            <input
              type="number"
              dir="ltr"
              value={leadTime}
              onChange={(e) => setLeadTime(e.target.value)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">یادداشت</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitInquirySupplier.isPending}
              className="rounded bg-main-600 px-4 py-2 text-xs font-medium text-white hover:bg-main-700 disabled:opacity-50"
            >
              {submitInquirySupplier.isPending ? "در حال ثبت..." : "ثبت پاسخ"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function InquiryDetail({ inquiryId }: { inquiryId: number }) {
  const router = useRouter();
  const { cancelInquiry } = useInquiryMutations();
  const { data: inquiry, isLoading } = useInquiry(inquiryId);

  const handleCancel = () => {
    if (confirm("آیا از لغو این استعلام اطمینان دارید؟")) {
      cancelInquiry.mutate(inquiryId, {
        onSuccess: () => {
          toast.success("استعلام لغو شد");
          router.push("/dashboard/inquiries");
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!inquiry) return null;

  return (
    <div className="w-full space-y-6">
      <PageHeader title={`استعلام #${inquiry.id}`} description="جزئیات استعلام و پاسخ‌های تأمین‌کنندگان">
        {inquiry.status === "pending" && (
          <button
            type="button"
            onClick={handleCancel}
            disabled={cancelInquiry.isPending}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900/40 dark:hover:bg-red-950/30"
          >
            <Ban className="h-4 w-4" />
            لغو استعلام
          </button>
        )}
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-gray-200 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
          <p className="text-xs text-gray-500">محصول</p>
          <p className="mt-1 font-medium text-gray-900 dark:text-white">
            {inquiry.product?.name ?? `محصول #${inquiry.product_id}`}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
          <p className="text-xs text-gray-500">باندل</p>
          <p className="mt-1 font-medium text-gray-900 dark:text-white">
            {inquiry.bundle?.name ?? "—"}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
          <p className="text-xs text-gray-500">وضعیت</p>
          <p className="mt-1">
            <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusClass(inquiry.status)}`}>
              {INQUIRY_STATUS_LABELS[inquiry.status]}
            </span>
            {inquiry.is_manual && (
              <span className="mr-2 text-xs font-medium text-purple-600 dark:text-purple-400">دستی</span>
            )}
          </p>
        </div>
      </div>

      {inquiry.notes && (
        <div className="rounded-lg border border-gray-200 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
          <p className="text-xs text-gray-500">یادداشت</p>
          <p className="mt-1 text-sm text-gray-900 dark:text-white">{inquiry.notes}</p>
        </div>
      )}

      <div className="rounded-lg border border-gray-200 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
        <h2 className="mb-3 text-base font-semibold text-gray-900 dark:text-white">تأمین‌کنندگان</h2>
        {!inquiry.inquiry_suppliers?.length ? (
          <p className="text-sm text-gray-500">تأمین‌کننده‌ای تخصیص داده نشده است.</p>
        ) : (
          <div className="space-y-2">
            {inquiry.inquiry_suppliers.map((s) => (
              <SupplierRow
                key={s.id}
                supplier={s}
                onSubmitted={() => router.refresh()}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}