"use client";

// features/pre-invoices/components/pre-invoice-sla-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import {
  canManageInvoiceRecord,
  canManagePreInvoiceRecord,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useCommitmentForm,
  usePreInvoice,
  useUploadSla,
} from "../hooks/use-pre-invoices";

function apiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: { message?: string }; message?: string }
      | undefined;
    return data?.error?.message ?? data?.message ?? fallback;
  }
  return fallback;
}

export function PreInvoiceSlaPage({ id }: { id: number }) {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const { data: invoice, isLoading } = usePreInvoice(id);
  const uploadSla = useUploadSla(id);
  const commitmentForm = useCommitmentForm(id);
  const [media, setMedia] = useState<MediaItem | null>(null);

  const back = () => router.push(`/dashboard/pre-invoices/${id}`);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!invoice) return null;

  const canManage = invoice.is_invoice
    ? canManageInvoiceRecord(permissions, invoice.created_by, admin?.id)
    : canManagePreInvoiceRecord(permissions, invoice.created_by, admin?.id);

  if (!canManage) {
    return (
      <div className="w-full space-y-6">
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          شما دسترسی مدیریت این سفارش را ندارید.
        </p>
      </div>
    );
  }

  const handleSubmit = () => {
    if (!media) {
      toast.error("ابتدا فایل SLA را بارگذاری کنید");
      return;
    }
    uploadSla.mutate(
      { media_id: media.id },
      {
        onSuccess: () => {
          toast.success("SLA ثبت شد");
          back();
        },
        onError: (error) =>
          toast.error(apiErrorMessage(error, "خطا در ثبت SLA")),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5">
        <div className="text-right">
          <h1 className="mb-1 text-base font-bold text-gray-900">
            سفارش {invoice.customer?.legal_name ?? ""}
          </h1>
          <p className="text-xs text-gray-500">شماره سفارش: {invoice.id}</p>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="text-sm font-bold text-gray-800">
          آپلود فرم سفارش محصول (SLA سفارش)
        </h2>
        <button
          type="button"
          onClick={back}
          aria-label="بازگشت"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-col gap-6 rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 p-4">
          <div className="text-right">
            <h3 className="mb-1 text-sm font-bold text-gray-900">
              فرم تعهد سفارش
            </h3>
            <p className="text-[11px] text-gray-500">
              مشخصات شرکت، اقلام BOM، شرایط پرداخت و تاریخ تحویل
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() => commitmentForm.mutate()}
            disabled={commitmentForm.isPending}
          >
            {commitmentForm.isPending ? "در حال آماده‌سازی..." : "پیش‌نمایش فرم"}
          </Button>
        </div>

        <MediaUploader
          mode="single"
          variant="dropzone"
          accept="image/*,application/pdf"
          dropzoneTitle="بارگذاری تصویر یا PDF"
          hint="فرمت‌های مجاز: JPG, PNG, PDF | حداکثر ۱۰ مگابایت"
          value={media}
          onSuccess={(data) => setMedia(Array.isArray(data) ? data[0] : data)}
          onRemove={() => setMedia(null)}
        />

        <p className="text-right text-xs font-bold text-gray-800">
          ***توجه: فایل PDF یا عکس فرم را (که حتماً امضا شده باشد) اینجا آپلود
          کنید.
        </p>

        <div className="mt-2 flex gap-3">
          <Button variant="outline" onClick={back}>
            انصراف
          </Button>
          <Button
            variant="default"
            onClick={handleSubmit}
            disabled={!media || uploadSla.isPending}
          >
            {uploadSla.isPending ? "در حال ثبت..." : "ثبت SLA به مشتری"}
          </Button>
        </div>
      </div>
    </div>
  );
}
