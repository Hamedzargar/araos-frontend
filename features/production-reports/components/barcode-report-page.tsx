// features/production-reports/components/barcode-report-page.tsx
"use client";

import { Download, Loader2, Printer, Search } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useDataTableParams } from "@/features/data-table";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import {
  useBarcodeReport,
  useBarcodeReportPdf,
} from "../hooks/use-production-reports";
import { ReportStatCard } from "./report-stat-card";

interface BarcodeReportPageProps {
  invoiceId?: number;
  preInvoiceCode?: string;
}

export function BarcodeReportPage({
  invoiceId,
  preInvoiceCode,
}: BarcodeReportPageProps) {
  const {
    page,
    perPage,
    searchQuery,
    searchTerm,
    setSearchTerm,
    handlePaginationChange,
  } = useDataTableParams({ defaultPageSize: 15 });
  const { data, isLoading, isError, error } = useBarcodeReport({
    invoice_id: invoiceId,
    pre_invoice_code: preInvoiceCode,
    search: searchQuery,
    page,
    per_page: perPage,
  });
  const pdf = useBarcodeReportPdf();

  const rows = data?.data ?? [];
  const meta = data?.meta;
  const metrics = meta?.metrics;
  const invoiceCode =
    rows[0]?.invoice?.pre_invoice_code ?? preInvoiceCode ?? "—";
  const customerName =
    rows[0]?.invoice?.customer?.legal_name ?? "گزارش بارکدها";

  const goToPage = (nextPage: number) =>
    handlePaginationChange({ pageIndex: nextPage - 1, pageSize: perPage });

  const handlePdf = () => {
    pdf.mutate(
      { invoice_id: invoiceId, pre_invoice_code: preInvoiceCode },
      {
        onError: (error) =>
          toast.error(
            getApiErrorMessage(error, "دریافت خروجی PDF ناموفق بود.")
          ),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5 text-right">
        <div className="flex items-center justify-end gap-2">
          <h1 className="text-xl font-bold text-gray-900">
            آرشیو و گزارش بارکد
          </h1>
        </div>
        <p className="text-xs text-gray-500">
          {customerName} • گزارش فاکتور <span dir="ltr">{invoiceCode}</span>
        </p>
      </div>

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="default"
            className="bg-[#1f2937] px-5 py-2.5 text-xs hover:bg-gray-800"
            onClick={handlePdf}
            disabled={pdf.isPending}
          >
            <Download className="h-4 w-4" />
            {pdf.isPending ? "در حال آماده‌سازی..." : "خروجی PDF"}
          </Button>
          <Button
            variant="outline"
            className="px-5 py-2.5 text-xs"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            چاپ گزارش
          </Button>
        </div>
        <div className="w-full lg:w-80">
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="جستجوی بارکد یا محصول..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs font-bold text-gray-800">
        <span>
          نمایش {formatPrice(meta?.from ?? 0)} تا {formatPrice(meta?.to ?? 0)} از{" "}
          {formatPrice(meta?.total ?? 0)} رکورد
        </span>
        <span>
          لیست بارکدهای فاکتور <span dir="ltr">{invoiceCode}</span>
        </span>
      </div>

      {metrics && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <ReportStatCard
            label="کل بارکدهای ساخته‌شده"
            value={formatPrice(metrics.total_barcodes)}
            hint="تمام رکوردهای این فاکتور"
          />
          <ReportStatCard
            label="تولیدشده"
            value={formatPrice(metrics.produced)}
            hint={`${formatPrice(metrics.progress_percent)}٪ از کل بارکدها`}
            valueClassName="text-green-600"
          />
          <ReportStatCard
            label="تولیدنشده"
            value={formatPrice(metrics.not_produced)}
            hint="در انتظار تولید"
          />
          <ReportStatCard
            label="تعداد اسکن‌شده / درصد پیشرفت"
            value={
              <span className="text-green-600">
                {formatPrice(metrics.scanned)} /{" "}
                {formatPrice(metrics.total_barcodes)}
              </span>
            }
          >
            <div className="mt-1 flex w-full flex-col gap-1">
              <span className="text-left text-[10px] text-gray-400">
                {formatPrice(metrics.progress_percent)}٪ پیشرفت اسکن
              </span>
              <Progress
                value={metrics.progress_percent}
                tone="green"
                className="h-1.5"
              />
            </div>
          </ReportStatCard>
        </div>
      )}

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : isError ? (
        <Alert tone="danger" title="خطا در دریافت گزارش">
          {getApiErrorMessage(error, "دریافت گزارش بارکد ناموفق بود.")}
        </Alert>
      ) : rows.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-400">
          موردی یافت نشد.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="w-16 whitespace-nowrap p-4 text-center font-bold text-gray-900">
                    ردیف
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    کد بارکد / سریال
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    نام محصول / پروژه
                  </th>
                  <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                    وضعیت اسکن
                  </th>
                  <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                    تاریخ و ساعت اسکن
                  </th>
                  <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                    اپراتور / کاربر
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const scanned = row.scan_status === "scanned";
                  const operator =
                    row.operator?.name ??
                    row.qc_passed_by?.name ??
                    row.assembled_by?.name ??
                    "-";
                  return (
                    <tr
                      key={row.id}
                      className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                    >
                      <td className="p-4 text-center text-gray-600">
                        {formatPrice((meta?.from ?? 1) + index)}
                      </td>
                      <td className="p-4 font-mono text-gray-800" dir="ltr">
                        {row.assemble_barcode}
                      </td>
                      <td className="p-4 text-gray-800">
                        {row.product?.name ?? row.bundle?.name ?? "—"}
                      </td>
                      <td className="p-4 text-center">
                        <Badge
                          tone={scanned ? "green" : "red"}
                          className="px-3 py-1 text-[10px]"
                        >
                          {row.scan_status_label ??
                            (scanned ? "اسکن‌شده" : "اسکن‌نشده")}
                        </Badge>
                      </td>
                      <td className="p-4 text-center text-gray-600">
                        {row.qc_passed_at ?? "-"}
                      </td>
                      <td className="p-4 text-center text-gray-600">
                        {operator}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Button
              variant="default"
              size="sm"
              className="bg-[#1f2937] px-6 py-2 text-xs hover:bg-gray-800"
              onClick={() => goToPage(Math.min(meta.last_page, page + 1))}
              disabled={page >= meta.last_page}
            >
              بعدی
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="px-6 py-2 text-xs"
              onClick={() => goToPage(Math.max(1, page - 1))}
              disabled={page <= 1}
            >
              قبلی
            </Button>
          </div>
          <span className="text-xs text-gray-500">
            صفحه {formatPrice(page)} از {formatPrice(meta.last_page)}
          </span>
        </div>
      )}
    </div>
  );
}
