"use client";

import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  ExcelImportModal,
  type ExcelImportResultView,
} from "@/components/ui/excel-import-modal";
import { formatApiError } from "@/lib/api-error";
import {
  useLeadImportMutation,
  useLeadTemplateDownload,
} from "../hooks/use-leads";
import type { LeadImportResult, LeadImportRow } from "../types";

const LEAD_IMPORT_FIELD_LABELS: Record<string, string> = {
  trade_name: "نام تجاری",
  organizational_unit: "واحد سازمانی",
  full_name: "نام و نام خانوادگی رابط",
  phone: "شماره تماس رابط",
  lead_type: "نوع لید",
  interaction_type: "نوع تعامل",
  input_source: "کانال ورودی",
  note: "یادداشت",
  referrer_name: "معرف",
  referrer_phone: "شماره تماس معرف",
  other_channel_name: "نام کانال دیگر",
  row: "ردیف",
};

function errorText(errors?: Record<string, string[] | string>): string {
  if (!errors) return "—";
  return Object.entries(errors)
    .flatMap(([field, value]) => {
      const label = LEAD_IMPORT_FIELD_LABELS[field] ?? field;
      const messages = Array.isArray(value) ? value : [value];
      return messages.map((message) => `${label}: ${message}`);
    })
    .join("، ");
}

function rowDetail(row: LeadImportRow) {
  if (row.status === "created") {
    return row.is_second_lead ? (
      <Badge tone="blue">لید دوم (CRM)</Badge>
    ) : (
      "—"
    );
  }
  if (row.status === "skipped") {
    return row.reason === "duplicate" ? "تکراری" : row.reason ?? "—";
  }
  return errorText(row.errors);
}

function toView(result: LeadImportResult): ExcelImportResultView {
  const secondLeads = result.rows.filter(
    (row) => row.status === "created" && row.is_second_lead
  ).length;

  return {
    summary: result,
    rows: result.rows.map((row) => ({
      row: row.row,
      status: row.status,
      name: row.trade_name,
      detail: rowDetail(row),
    })),
    extra:
      secondLeads > 0 ? (
        <Alert tone="info">
          {secondLeads} ردیف به صف «لید دوم» CRM منتقل شد و از ارزیابی بازاریابی
          عبور نمی‌کند.
        </Alert>
      ) : undefined,
  };
}

export function LeadImportModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const importMutation = useLeadImportMutation();
  const download = useLeadTemplateDownload();

  return (
    <ExcelImportModal
      open={open}
      onClose={onClose}
      title="ورود گروهی لیدها"
      description="بارگذاری فایل اکسل برای ثبت گروهی لیدهای بازاریابی"
      nameLabel="نام تجاری"
      help={
        <>
          <Alert tone="warning" title="قبل از بارگذاری">
            در شیت «لیدها» چهار ردیف نمونه (زردرنگ) وجود دارد. آن‌ها را حذف یا با
            داده‌های واقعی جایگزین کنید؛ در غیر این صورت مانند ردیف‌های عادی وارد
            می‌شوند.
          </Alert>

          <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-600">
            <p className="font-medium text-gray-900">راهنما</p>
            <ul className="mt-1 list-disc space-y-1 pr-4 leading-relaxed">
              <li>
                فایل باید با پسوند <span dir="ltr">.xlsx</span> و حداکثر ۵
                مگابایت باشد؛ فقط شیت اول خوانده می‌شود.
              </li>
              <li>
                ستون‌های الزامی: نام تجاری، واحد سازمانی، نام رابط، نوع لید، نوع
                تعامل، کانال ورودی.
              </li>
              <li>
                واحد سازمانی، نوع لید و نوع تعامل: مقدار انگلیسی یا برچسب فارسی.
              </li>
              <li>کانال ورودی: نام یا شناسه منبع ورودی.</li>
              <li>
                معرف و شماره تماس معرف وقتی الزامی است که کانال ورودی نیاز به
                معرف داشته باشد.
              </li>
              <li>نام کانال دیگر وقتی الزامی است که کانال «سایر» باشد.</li>
              <li>
                شیت‌های «راهنما» و «مقادیر مجاز» فقط برای مرجع هستند و وارد
                نمی‌شوند.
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
