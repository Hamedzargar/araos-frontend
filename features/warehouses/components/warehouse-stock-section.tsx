"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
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
import { Select } from "@/components/ui/select";
import {
  canAdjustWarehouseStock,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useWarehouses, useWarehouseStock } from "../hooks/use-warehouses";
import type { WarehouseStockItem } from "../types";
import { AdjustStockModal } from "./adjust-stock-modal";

const columnHelper = createServerColumnHelper<WarehouseStockItem>();

export function WarehouseStockSection() {
  const [warehouseId, setWarehouseId] = useState<number>();
  const [adjusting, setAdjusting] = useState<WarehouseStockItem | null>(null);
  const { data: permissions } = usePermissions();
  const canAdjust = canAdjustWarehouseStock(permissions);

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

  const { data: warehousesData } = useWarehouses({ per_page: 100 });
  const { data, isLoading } = useWarehouseStock({
    warehouse_id: warehouseId,
    page,
    per_page: perPage,
    search: searchQuery,
  });

  const warehouseOptions = useMemo(
    () =>
      (warehousesData?.data ?? []).map((warehouse) => ({
        value: warehouse.id,
        label: warehouse.name,
      })),
    [warehousesData]
  );

  const warehouseNameById = useMemo(
    () =>
      Object.fromEntries(
        (warehousesData?.data ?? []).map((warehouse) => [
          warehouse.id,
          warehouse.name,
        ])
      ) as Record<number, string>,
    [warehousesData]
  );

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.display({
          id: "warehouse",
          header: "انبار",
          cell: ({ row }) =>
            warehouseNameById[row.original.warehouse_id] ?? "—",
        }),
        columnHelper.accessor("product_name", {
          header: "نام کالا",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("barcode", {
          header: "بارکد",
          cell: (info) => <span dir="ltr">{info.getValue() || "—"}</span>,
        }),
        columnHelper.accessor("on_hand", {
          header: "موجودی",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("reserved", {
          header: "رزرو شده",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("available", {
          header: "قابل استفاده",
          cell: (info) => info.getValue(),
        }),
        ...(canAdjust
          ? [
              columnHelper.display({
                id: "actions",
                header: "عملیات",
                cell: ({ row }) => (
                  <ActionIcon
                    icon={SlidersHorizontal}
                    label="تعدیل موجودی"
                    tone="blue"
                    onClick={() => setAdjusting(row.original)}
                  />
                ),
              }),
            ]
          : []),
      ]),
    [warehouseNameById, canAdjust]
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
        title="عملیات انبار"
        description="مشاهده و تعدیل موجودی کالاها در انبارها"
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی کالا..."
        />
        <div className="w-full sm:w-64">
          <Select
            instanceId="stock-warehouse-filter"
            isClearable
            placeholder="همه انبارها"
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
        loadingMessage="در حال دریافت موجودی..."
        emptyMessage="موجودی یافت نشد."
      />

      {canAdjust && (
        <AdjustStockModal
          item={adjusting}
          onClose={() => setAdjusting(null)}
        />
      )}
    </div>
  );
}
