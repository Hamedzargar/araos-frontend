"use client";

// features/supply-orders/components/warehouse-incoming-supply-page.tsx
import { useMemo, useState } from "react";
import { Eye, PackageCheck } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable, useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { ActionIcon } from "@/components/ui/action-icon";
import { Drawer } from "@/components/ui/drawer";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { useWarehouses } from "@/features/warehouses/hooks/use-warehouses";
import { useWarehouseIncomingSupplyOrders } from "../hooks/use-supply-orders";
import { WarehouseApprovalPanel } from "./warehouse-approval-panel";
import type { SupplyOrder, WarehouseIncomingStatus } from "../types";

const columnHelper = createServerColumnHelper<SupplyOrder>();

const STATUS_CARDS: {
  value: WarehouseIncomingStatus;
  label: string;
  tone: "default" | "green" | "amber" | "red" | "blue";
}[] = [
  { value: "all", label: "همه", tone: "default" },
  { value: "incoming", label: "در انتظار تحویل / در راه", tone: "amber" },
  { value: "accepted", label: "تایید شده", tone: "green" },
  { value: "accepted_with_issues", label: "تایید با مغایرت", tone: "blue" },
  { value: "rejected", label: "رد شده", tone: "red" },
];

/** Warehouse queue: supply orders with an announced delivery date awaiting approval. */
export function WarehouseIncomingSupplyPage() {
  const [warehouseId, setWarehouseId] = useState<number>();
  const [warehouseStatus, setWarehouseStatus] =
    useState<WarehouseIncomingStatus>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const {
    page,
    perPage,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
    resetToFirstPage,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useWarehouseIncomingSupplyOrders({
    warehouse_status: warehouseStatus,
    warehouse_id: warehouseId,
    page,
    per_page: perPage,
  });
  const { data: warehousesData } = useWarehouses({ per_page: 100 });

  const warehouseOptions = useMemo(
    () =>
      (warehousesData?.data ?? []).map((warehouse) => ({
        value: warehouse.id,
        label: warehouse.name,
      })),
    [warehousesData]
  );

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.display({
          id: "product",
          header: "کالا",
          cell: ({ row }) =>
            row.original.component?.product?.name ??
            row.original.products?.join("، ") ??
            "—",
        }),
        columnHelper.display({
          id: "supplier",
          header: "تأمین‌کننده",
          cell: ({ row }) =>
            row.original.supplier?.name ?? row.original.supplier_name ?? "—",
        }),
        columnHelper.display({
          id: "warehouse",
          header: "انبار",
          cell: ({ row }) =>
            row.original.warehouse?.name ?? row.original.warehouse_name ?? "—",
        }),
        columnHelper.accessor("promised_delivery_date", {
          header: "تاریخ تحویل اعلامی",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.accessor("deliverer_name", {
          header: "تحویل‌دهنده",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.accessor("total_quantity", {
          header: "تعداد",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => {
            const isIncoming = !row.original.warehouse_status;
            return (
              <div className="flex items-center gap-1">
                <ActionIcon
                  icon={isIncoming ? PackageCheck : Eye}
                  label={isIncoming ? "تایید انبار" : "مشاهده"}
                  tone={isIncoming ? "green" : "blue"}
                  onClick={() => setSelectedOrderId(row.original.id)}
                />
              </div>
            );
          },
        }),
      ]),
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

  const metrics = data?.meta?.metrics;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="ورود کالا از تامین"
        description="سفارش‌های تامین با تاریخ تحویل اعلامی — در انتظار تحویل، تایید شده یا رد شده"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {STATUS_CARDS.map((card) => (
          <StatCard
            key={card.value}
            label={card.label}
            value={metrics?.[card.value] ?? 0}
            tone={card.tone}
            active={warehouseStatus === card.value}
            onClick={() => {
              setWarehouseStatus(card.value);
              resetToFirstPage();
            }}
          />
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:w-64">
          <Select
            instanceId="incoming-warehouse-filter"
            isClearable
            placeholder="انبار"
            options={warehouseOptions}
            value={
              warehouseOptions.find((option) => option.value === warehouseId) ??
              null
            }
            onChange={(option) =>
              setWarehouseId(option ? Number(option.value) : undefined)
            }
          />
        </div>
      </div>

      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت سفارش‌ها..."
        emptyMessage="سفارشی با این وضعیت یافت نشد."
      />

      <Drawer
        open={selectedOrderId != null}
        onClose={() => setSelectedOrderId(null)}
        title="تایید انبار"
        size="lg"
        side="end"
      >
        {selectedOrderId != null && (
          <WarehouseApprovalPanel
            orderId={selectedOrderId}
            onDone={() => setSelectedOrderId(null)}
          />
        )}
      </Drawer>
    </div>
  );
}
