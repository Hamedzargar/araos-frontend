"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import {
  DataTable,
  DataTableSearch,
  useDataTableParams,
} from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { SUPPLY_ORDER_STATUSES } from "@/lib/enums";
import { useSupplyOrders } from "../hooks/use-supply-orders";
import {
  supplyOrderDisplayStatus,
  supplyOrderOverallStatusTone,
  type FinanceStatus,
  type SupplyOrder,
  type SupplyOrderStatus,
  type SupplyRequestStatus,
  type SupplyStageStatus,
  type WarehouseStatus,
} from "../types";

const columnHelper = createServerColumnHelper<SupplyOrder>();

const OVERALL_STATUS_OPTIONS = [
  { value: "pending", label: "در انتظار پذیرش" },
  { value: "awaiting_design", label: "در انتظار تایید طراحی" },
  { value: "awaiting_supplier_design", label: "در انتظار تایید طراحی توسط تامین‌کننده" },
  { value: "awaiting_feasibility", label: "در انتظار تایید امکان‌سنجی" },
  { value: "awaiting_finance_requirement", label: "در انتظار تعیین نیاز مالی" },
  { value: "ready_to_complete", label: "آماده تکمیل" },
  { value: "awaiting_payment_request", label: "در انتظار درخواست پرداخت" },
  { value: "payment_request_rejected", label: "درخواست پرداخت رد شده" },
  { value: "awaiting_finance_approval", label: "در انتظار تایید مالی" },
  { value: "awaiting_payment_order", label: "در انتظار دستور پرداخت" },
  { value: "awaiting_payment", label: "در انتظار پرداخت" },
  { value: "awaiting_supplier_approval", label: "در انتظار تایید تامین‌کننده" },
  { value: "awaiting_delivery_date", label: "در انتظار اعلام تاریخ تحویل" },
  { value: "awaiting_warehouse_receipt", label: "در انتظار تحویل به انبار" },
  { value: "done", label: "انجام شده" },
  { value: "rejected", label: "رد شده" },
  { value: "completed", label: "تکمیل شده" },
  { value: "cancelled", label: "لغو شده" },
];

const STAGE_STATUS_OPTIONS = [
  { value: "pending", label: "در انتظار" },
  { value: "in_progress", label: "در حال انجام" },
  { value: "done", label: "انجام شده" },
  { value: "rejected", label: "رد شده" },
];

const WAREHOUSE_STATUS_OPTIONS = [
  { value: "accepted", label: "تایید شده" },
  { value: "accepted_with_issues", label: "تایید با کسری/آسیب" },
  { value: "rejected", label: "رد شده" },
];

const FINANCE_STATUS_OPTIONS = [
  { value: "pending_requirement", label: "در انتظار تعیین وضعیت مالی" },
  { value: "pending_payment_request", label: "در انتظار درخواست پرداخت" },
  { value: "pending_finance", label: "در انتظار تایید مالی" },
  { value: "pending_payment_orders", label: "در انتظار دستور پرداخت" },
  { value: "approved", label: "تایید مالی شده" },
  { value: "rejected", label: "رد شده" },
];

const REQUEST_STATUS_OPTIONS = [
  { value: "pending", label: "در انتظار تایید مالی" },
  { value: "approved", label: "تایید شده" },
  { value: "rejected", label: "رد شده" },
  { value: "not_required", label: "بدون نیاز به تایید" },
];

const PAYMENT_ORDER_STATUS_OPTIONS = [
  { value: "pending", label: "در انتظار پرداخت" },
  { value: "paid", label: "پرداخت شده" },
  { value: "rejected", label: "رد تامین" },
  { value: "cancelled", label: "لغو شده" },
];

const STATUS_CARDS: {
  value: string;
  label: string;
  tone: "amber" | "purple" | "blue" | "gray";
  metric: "pending" | "awaiting_design" | "awaiting_warehouse_receipt" | "cancelled";
}[] = [
  { value: "pending", label: "در انتظار پذیرش", tone: "amber", metric: "pending" },
  {
    value: "awaiting_design,awaiting_supplier_design",
    label: "در انتظار تایید طراحی",
    tone: "purple",
    metric: "awaiting_design",
  },
  {
    value: "awaiting_warehouse_receipt",
    label: "در انتظار تحویل به انبار",
    tone: "blue",
    metric: "awaiting_warehouse_receipt",
  },
  { value: "cancelled", label: "لغو شده", tone: "gray", metric: "cancelled" },
];

export function SupplyOrderSection() {
  const router = useRouter();
  const [status, setStatus] = useState<SupplyOrderStatus>();
  const [overallStatus, setOverallStatus] = useState<string>();
  const [stageStatus, setStageStatus] = useState<SupplyStageStatus>();
  const [warehouseStatus, setWarehouseStatus] = useState<WarehouseStatus>();
  const [financeStatus, setFinanceStatus] = useState<FinanceStatus>();
  const [requestStatus, setRequestStatus] = useState<SupplyRequestStatus>();
  const [paymentOrderStatus, setPaymentOrderStatus] = useState<
    "pending" | "paid" | "rejected" | "cancelled"
  >();
  const [cardFilter, setCardFilter] = useState<string | null>(null);

  const {
    page,
    perPage,
    pagination,
    sorting,
    searchQuery,
    searchTerm,
    setSearchTerm,
    handlePaginationChange,
    handleSortingChange,
    resetToFirstPage,
  } = useDataTableParams({ defaultSortBy: "id" });

  const clearStatusFilters = () => {
    setStatus(undefined);
    setOverallStatus(undefined);
    setStageStatus(undefined);
    setWarehouseStatus(undefined);
    setFinanceStatus(undefined);
    setRequestStatus(undefined);
    setPaymentOrderStatus(undefined);
    setCardFilter(null);
  };

  const selectStatusFilter = <T,>(
    setter: (value: T | undefined) => void,
    value: T | undefined
  ) => {
    clearStatusFilters();
    setter(value);
    resetToFirstPage();
  };

  const toggleCard = (value: string) => {
    const next = cardFilter === value ? null : value;
    clearStatusFilters();
    setCardFilter(next);
    resetToFirstPage();
  };

  // sady: کارت «همه» وقتی هیچ فیلتر وضعیتی فعال نیست، همیشه فعال است
  const allActive =
    !status &&
    !overallStatus &&
    !stageStatus &&
    !warehouseStatus &&
    !financeStatus &&
    !requestStatus &&
    !paymentOrderStatus &&
    !cardFilter;

  const { data, isLoading } = useSupplyOrders({
    page,
    per_page: perPage,
    search: searchQuery,
    status,
    overall_status: cardFilter ?? overallStatus,
    stage_status: stageStatus,
    warehouse_status: warehouseStatus,
    finance_status: financeStatus,
    request_status: requestStatus,
    payment_order_status: paymentOrderStatus,
  });

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.display({
          id: "products",
          header: "کالا",
          cell: ({ row }) => (row.original.products ?? []).join("، ") || "—",
        }),
        columnHelper.accessor("total_quantity", {
          header: "تعداد",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "supplier",
          header: "تأمین‌کننده",
          cell: ({ row }) => {
            const order = row.original;
            const name = order.supplier?.name ?? order.supplier_name ?? "—";
            return (
              <div className="flex flex-col items-start gap-1">
                <span>{name}</span>
                {order.supplier?.is_profile_completed === false && (
                  <Badge tone="amber">اطلاعات ناقص</Badge>
                )}
              </div>
            );
          },
        }),
        columnHelper.display({
          id: "status",
          header: "وضعیت",
          cell: ({ row }) => {
            const order = row.original;
            const display = supplyOrderDisplayStatus(order);
            return (
              <div className="flex flex-col items-start gap-1">
                <Badge tone={supplyOrderOverallStatusTone(display.status)}>
                  {display.label}
                </Badge>
                {order.is_delayed && <Badge tone="red">تاخیر</Badge>}
                {order.has_discrepancy && (
                  <Badge tone="amber">مغایرت</Badge>
                )}
              </div>
            );
          },
        }),
        columnHelper.display({
          id: "settlement_method",
          header: "نحوه خرید",
          cell: ({ row }) => {
            const method = row.original.settlement_method;
            if (method === "credit") return "اعتباری";
            if (method === "cash") return "نقدی";
            return "—";
          },
        }),
        columnHelper.display({
          id: "label",
          header: "نوع سفارش",
          cell: ({ row }) => {
            const value = row.original.label;
            if (!value) return "—";
            const tone =
              value === "delayed"
                ? "amber"
                : value === "complementary"
                  ? "blue"
                  : "gray";
            return (
              <Badge tone={tone}>
                {row.original.label_label ?? value}
              </Badge>
            );
          },
        }),
        columnHelper.accessor("ordered_at", {
          header: "تاریخ سفارش",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <Button
              variant="outline"
              size="sm"
              className="px-4 py-1.5 text-[11px]"
              onClick={() =>
                router.push(`/dashboard/supply-orders/${row.original.id}`)
              }
            >
              جزییات
            </Button>
          ),
        }),
      ]),
    [router]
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

  const metrics = data?.meta?.metrics;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="سفارش‌های تامین"
        description="مدیریت سفارش‌های خرید کالا از تأمین‌کنندگان"
      />

      <DataTableSearch
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="جست‌وجوی سفارش‌ها..."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="همه"
          value={metrics?.all ?? 0}
          active={allActive}
          onClick={() => {
            clearStatusFilters();
            resetToFirstPage();
          }}
        />
        {STATUS_CARDS.map((card) => (
          <StatCard
            key={card.value}
            label={card.label}
            value={metrics?.[card.metric] ?? 0}
            tone={card.tone}
            active={cardFilter === card.value}
            onClick={() => toggleCard(card.value)}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          instanceId="so-main-status-filter"
          isClearable
          placeholder="وضعیت اصلی"
          options={[...SUPPLY_ORDER_STATUSES]}
          value={
            SUPPLY_ORDER_STATUSES.find((option) => option.value === status) ??
            null
          }
          onChange={(option) =>
            selectStatusFilter(
              setStatus,
              option?.value as SupplyOrderStatus | undefined
            )
          }
        />
        <Select
          instanceId="so-overall-status-filter"
          isClearable
          placeholder="وضعیت کلی"
          options={OVERALL_STATUS_OPTIONS}
          value={
            OVERALL_STATUS_OPTIONS.find(
              (option) => option.value === overallStatus
            ) ?? null
          }
          onChange={(option) =>
            selectStatusFilter(
              setOverallStatus,
              option?.value as string | undefined
            )
          }
        />
        <Select
          instanceId="so-stage-status-filter"
          isClearable
          placeholder="وضعیت مرحله"
          options={STAGE_STATUS_OPTIONS}
          value={
            STAGE_STATUS_OPTIONS.find(
              (option) => option.value === stageStatus
            ) ?? null
          }
          onChange={(option) =>
            selectStatusFilter(
              setStageStatus,
              option?.value as SupplyStageStatus | undefined
            )
          }
        />
        <Select
          instanceId="so-warehouse-status-filter"
          isClearable
          placeholder="وضعیت انبار"
          options={WAREHOUSE_STATUS_OPTIONS}
          value={
            WAREHOUSE_STATUS_OPTIONS.find(
              (option) => option.value === warehouseStatus
            ) ?? null
          }
          onChange={(option) =>
            selectStatusFilter(
              setWarehouseStatus,
              option?.value as WarehouseStatus | undefined
            )
          }
        />
        <Select
          instanceId="so-finance-status-filter"
          isClearable
          placeholder="وضعیت مالی"
          options={FINANCE_STATUS_OPTIONS}
          value={
            FINANCE_STATUS_OPTIONS.find(
              (option) => option.value === financeStatus
            ) ?? null
          }
          onChange={(option) =>
            selectStatusFilter(
              setFinanceStatus,
              option?.value as FinanceStatus | undefined
            )
          }
        />
        <Select
          instanceId="so-request-status-filter"
          isClearable
          placeholder="وضعیت درخواست مالی"
          options={REQUEST_STATUS_OPTIONS}
          value={
            REQUEST_STATUS_OPTIONS.find(
              (option) => option.value === requestStatus
            ) ?? null
          }
          onChange={(option) =>
            selectStatusFilter(
              setRequestStatus,
              option?.value as SupplyRequestStatus | undefined
            )
          }
        />
        <Select
          instanceId="so-payment-order-status-filter"
          isClearable
          placeholder="وضعیت دستور پرداخت"
          options={PAYMENT_ORDER_STATUS_OPTIONS}
          value={
            PAYMENT_ORDER_STATUS_OPTIONS.find(
              (option) => option.value === paymentOrderStatus
            ) ?? null
          }
          onChange={(option) =>
            selectStatusFilter(
              setPaymentOrderStatus,
              option?.value as
                | "pending"
                | "paid"
                | "rejected"
                | "cancelled"
                | undefined
            )
          }
        />
      </div>

      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت سفارش‌ها..."
        emptyMessage="سفارشی یافت نشد."
      />
    </div>
  );
}
