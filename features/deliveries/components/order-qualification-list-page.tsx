"use client";

// features/deliveries/components/order-qualification-list-page.tsx
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ClipboardCheck } from "lucide-react";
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
import { useDeliveries } from "../hooks/use-deliveries";
import type { DeliveryOrder } from "../types";

const columnHelper = createServerColumnHelper<DeliveryOrder>();

export function OrderQualificationListPage() {
  const router = useRouter();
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
    status: "delivered",
  });

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("pre_invoice_code", {
          header: "کد سفارش",
          cell: (info) => <span dir="ltr">{info.getValue() ?? "—"}</span>,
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
          id: "qualification",
          header: "ارزیابی",
          cell: ({ row }) => {
            const order = row.original;
            if (
              order.qualification_completed_at ||
              order.qualification_average != null
            ) {
              return (
                <div className="flex items-center gap-2">
                  <Badge tone="green">تکمیل شده</Badge>
                  {order.qualification_average != null && (
                    <span
                      className="font-mono text-xs font-bold text-gray-700"
                      dir="ltr"
                    >
                      {order.qualification_average.toFixed(1)}
                    </span>
                  )}
                </div>
              );
            }
            return <Badge tone="amber">در انتظار ارزیابی</Badge>;
          },
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <ActionIcon
              icon={ClipboardCheck}
              label="ارزیابی"
              tone="blue"
              onClick={() =>
                router.push(
                  `/dashboard/deliveries/qualifications/${row.original.id}`
                )
              }
            />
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

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="ارزیابی سفارش‌ها"
        description="نظرسنجی پس از تسویه برای سفارش‌های تحویل‌شده به مشتری"
      />

      <DataTableSearch
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="جست‌وجوی کد سفارش یا مشتری..."
      />

      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت سفارش‌های تحویل‌شده..."
        emptyMessage="سفارش تحویل‌شده‌ای برای ارزیابی یافت نشد."
      />
    </div>
  );
}
