"use client";

// features/deliveries/components/delivery-list-page.tsx
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, PackageCheck } from "lucide-react";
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
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import { FilterPills } from "@/components/ui/filter-pills";
import { formatPrice } from "@/lib/utils";
import {
  canManageDeliveries,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useDeliveries } from "../hooks/use-deliveries";
import type { DeliveryOrder, DeliveryStatus } from "../types";

const columnHelper = createServerColumnHelper<DeliveryOrder>();

const STATUS_OPTIONS = [
  { value: "all", label: "همه" },
  { value: "pending", label: "در انتظار تحویل" },
  { value: "delivered", label: "تحویل شده" },
];

function statusTone(status: DeliveryStatus) {
  return status === "delivered" ? "green" : "amber";
}

export function DeliveryListPage() {
  const router = useRouter();
  const [status, setStatus] = useState("all");
  const { data: permissions } = usePermissions();
  const canManage = canManageDeliveries(permissions);

  const {
    page,
    perPage,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useDeliveries({
    page,
    per_page: perPage,
    search: searchQuery,
    status: status === "all" ? undefined : (status as DeliveryStatus),
  });

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("pre_invoice_code", {
          header: "کد سفارش",
          cell: (info) => (
            <span dir="ltr">{info.getValue() ?? "—"}</span>
          ),
        }),
        columnHelper.display({
          id: "customer",
          header: "مشتری",
          cell: ({ row }) => row.original.customer?.legal_name ?? "—",
        }),
        columnHelper.accessor("order_quantity", {
          header: "تعداد سفارش",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.accessor("production_quantity", {
          header: "تعداد تولید",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "batches",
          header: "بچ‌ها",
          cell: ({ row }) =>
            `${row.original.completed_batches_count} از ${row.original.batches_count}`,
        }),
        columnHelper.display({
          id: "progress",
          header: "پیشرفت",
          cell: ({ row }) =>
            row.original.progress ??
            `${row.original.delivered_to_delivery_count}/${row.original.batches_count}`,
        }),
        columnHelper.accessor("status", {
          header: "وضعیت",
          cell: (info) => (
            <Badge tone={statusTone(info.getValue())}>
              {info.row.original.status_label ?? info.getValue()}
            </Badge>
          ),
        }),
        columnHelper.display({
          id: "payment",
          header: "پرداخت",
          cell: ({ row }) => {
            const { fully_paid, remaining_amount } = row.original;
            return (
              <div className="flex flex-col gap-0.5 text-xs">
                <Badge tone={fully_paid ? "green" : "amber"}>
                  {fully_paid ? "پرداخت کامل" : "مانده پرداخت"}
                </Badge>
                {!fully_paid && (
                  <span className="text-gray-500">
                    {formatPrice(remaining_amount ?? 0)} ریال
                  </span>
                )}
              </div>
            );
          },
        }),
        columnHelper.display({
          id: "delivery",
          header: "تحویل",
          cell: ({ row }) => {
            const delivery = row.original.delivery;
            if (!delivery) return "—";
            return (
              <div className="flex flex-col gap-0.5 text-xs">
                <span className="font-medium text-gray-800">
                  {delivery.receiver_name}
                </span>
                <span className="text-gray-500">{delivery.delivered_at}</span>
              </div>
            );
          },
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <div className="flex items-center gap-1">
              <ActionIcon
                icon={Eye}
                label="مشاهده"
                tone="blue"
                onClick={() =>
                  router.push(`/dashboard/deliveries/${row.original.id}`)
                }
              />
              {canManage && (
                <ActionIcon
                  icon={PackageCheck}
                  label="ثبت تحویل"
                  tone="green"
                  disabled={!row.original.can_deliver}
                  onClick={() =>
                    router.push(`/dashboard/deliveries/${row.original.id}`)
                  }
                />
              )}
            </div>
          ),
        }),
      ]),
    [router, canManage]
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
        title="تحویل به مشتری"
        description="تحویل سفارش‌های تکمیل‌شده به مشتری و ثبت تحویل‌گیرنده"
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterPills
          options={STATUS_OPTIONS}
          value={status}
          onChange={setStatus}
        />
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی کد سفارش یا مشتری..."
        />
      </div>

      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت سفارش‌ها..."
        emptyMessage="سفارشی برای تحویل یافت نشد."
      />
    </div>
  );
}
