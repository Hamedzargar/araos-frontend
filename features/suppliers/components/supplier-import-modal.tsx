"use client";

import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import {
  ExcelImportModal,
  type ExcelImportResultView,
} from "@/components/ui/excel-import-modal";
import { formatApiError } from "@/lib/api-error";
import { SUPPLIER_FIELD_LABELS } from "../schemas/supplier.schema";
import {
  useSupplierImportMutation,
  useSupplierTemplateDownload,
} from "../hooks/use-suppliers";
import type {
  SupplierImportResult,
  SupplierImportRow,
} from "../types/supplier.types";

function errorText(errors?: Record<string, string[] | string>): string {
  if (!errors) return "—";
  return Object.entries(errors)
    .flatMap(([field, value]) => {
      const label = SUPPLIER_FIELD_LABELS[field] ?? field;
      const messages = Array.isArray(value) ? value : [value];
      return messages.map((message) => `${label}: ${message}`);
    })
    .join("، ");
}

function rowDetail(row: SupplierImportRow): string {
  if (row.status === "skipped") {
    return row.reason === "duplicate" ? "تکراری" : row.reason ?? "—";
  }
  if (row.status === "failed") return errorText(row.errors);
  return "—";
}

function toView(result: SupplierImportResult): ExcelImportResultView {
  return {
    summary: result,
    rows: result.rows.map((row) => ({
      row: row.row,
      status: row.status,
      name: row.name,
      detail: rowDetail(row),
    })),
  };
}

export function SupplierImportModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const importMutation = useSupplierImportMutation();
  const download = useSupplierTemplateDownload();

  return (
    <ExcelImportModal
      open={open}
      onClose={onClose}
      title="ورود گروهی تأمین‌کنندگان"
      description="بارگذاری فایل اکسل برای ایجاد گروهی تأمین‌کنندگان"
      nameLabel="نام"
      help={
        <>
          <Alert tone="warning" title="قبل از بارگذاری">
            در شیت «تامین‌کنندگان» دو ردیف نمونه (زردرنگ) وجود دارد. آن‌ها را حذف
            یا با داده‌های واقعی جایگزین کنید؛ در غیر این صورت مانند ردیف‌های
            عادی وارد می‌شوند.
          </Alert>

          <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-600">
            <p className="font-medium text-gray-900">راهنما</p>
            <ul className="mt-1 list-disc space-y-1 pr-4 leading-relaxed">
              <li>
                فایل باید با پسوند <span dir="ltr">.xlsx</span> و حداکثر ۵
                مگابایت باشد.
              </li>
              <li>
                فقط شیت اول خوانده می‌شود؛ داده‌ها باید از ردیف بعد از سرستون‌ها
                شروع شوند.
              </li>
              <li>
                شناسه ملی فقط برای شخص حقوقی و کد ملی فقط برای شخص حقیقی است.
              </li>
              <li>
                تأمین‌کنندگان واردشده در وضعیت «در انتظار تأیید» ثبت می‌شوند و
                باید کارشناس تأمین آن‌ها تعیین شود.
              </li>
            </ul>
          </div>
        </>
      }
      onDownloadTemplate={() =>
        download.mutate(undefined, {
          onError: (e) => toast.error(formatApiError(e)),
        })
      }
      isDownloading={download.isPending}
      onImport={async (file) => toView(await importMutation.mutateAsync(file))}
    />
  );
}
