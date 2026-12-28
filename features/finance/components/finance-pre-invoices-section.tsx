"use client";

// features/finance/components/finance-pre-invoices-section.tsx
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable, useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { enumLabel } from "@/lib/enums";
import { formatPrice } from "@/lib/utils";
import { INVOICE_STATUSES, invoiceStatusTone } from "@/features/pre-invoices/types";
import { useFinancePreInvoices } from "../hooks/use-finance-pre-invoices";
import {
  FINANCE_PAYMENT_STATUSES,
  type FinancePaymentRow,
  type FinancePaymentStatus,
} from "../types";

const columnHelper = createServerColumnHelper<FinancePaymentRow>();

function statusTone(status: FinancePaymentStatus): "green" | "amber" | "red" | "gray" {
  if (status === "paid") return "green";
  if (status === "pending") return "amber";
  if (status === "bounced" || status === "overdue") return "red";
  return "gray";
}

function money(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

export function FinancePreInvoicesSection() {
  const router = useRouter();
  const [status, setStatus] = useState<FinancePaymentStatus>();
  const [invoiceStatus, setInvoiceStatus] = useState<string>();

  const {
    page,
    perPage,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useFinancePreInvoices({
    page,
    per_page: perPage,
    status,
    invoice_status: invoiceStatus,
  });

  const columns = useMemo(
    () =>
      columnHelper.columns([
        // sady: تنها کد نمایشی = کد سفارش (شناسه فاکتور)
        columnHelper.accessor("order_number", {
          header: "کد سفارش",
          cell: (info) => info.getValue(),
        }),
        columnHelper.display({
          id: "customer",
          header: "مشتری",
          cell: ({ row }) => row.original.customer?.legal_name ?? "—",
        }),
        columnHelper.accessor("current_payment", {
          header: "پرداخت فعلی",
          cell: (info) => money(info.getValue()),
        }),
        columnHelper.accessor("total_paid", {
          header: "مجموع پرداخت",
          cell: (info) => money(info.getValue()),
        }),
        columnHelper.accessor("status", {
          header: "وضعیت پرداخت",
          cell: (info) => (
            <Badge tone={statusTone(info.getValue())}>
              {info.row.original.status_label ??
                enumLabel(FINANCE_PAYMENT_STATUSES, info.getValue())}
            </Badge>
          ),
        }),
        columnHelper.accessor("invoice_status_label", {
          header: "وضعیت فاکتور",
          cell: (info) =>
            info.getValue() ? (
              <Badge tone={invoiceStatusTone(info.row.original.invoice_status)}>
                {info.getValue()}
              </Badge>
            ) : (
              "—"
            ),
        }),
        columnHelper.accessor("created_at", {
          header: "تاریخ",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <ActionIcon
              icon={Eye}
              label="مشاهده"
              tone="blue"
              onClick={() =>
                router.push(
                  `/dashboard/finance/pre-invoices/${row.original.order_number}`
                )
              }
            />
          ),
        }),
      ]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const table = useServerTable({
    data: data?.data ?? [],
    columns,
    totalRecords: data?.meta?.total ?? 0,
    pagination,
    sorting,
    onPaginationChange: handlePaginationChange,
    onSortingChange: handleSortingChange,
  });

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="تایید مالی پیش‌فاکتورها"
        description="بررسی و تایید/رد پرداخت‌های ثبت‌شده برای پیش‌فاکتورها"
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:w-48">
          <Select
            instanceId="fin-status-filter"
            isClearable
            placeholder="وضعیت پرداخت"
            options={[...FINANCE_PAYMENT_STATUSES]}
            value={
              FINANCE_PAYMENT_STATUSES.find(
                (option) => option.value === status
              ) ?? null
            }
            onChange={(option) =>
              setStatus(option?.value as FinancePaymentStatus | undefined)
            }
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            instanceId="fin-invoice-status-filter"
            isClearable
            placeholder="وضعیت فاکتور"
            options={[...INVOICE_STATUSES]}
            value={
              INVOICE_STATUSES.find(
                (option) => option.value === invoiceStatus
              ) ?? null
            }
            onChange={(option) =>
              setInvoiceStatus(option?.value as string | undefined)
            }
          />
        </div>
      </div>

      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت پرداخت‌ها..."
        emptyMessage="پرداختی یافت نشد."
      />
    </div>
  );
}
