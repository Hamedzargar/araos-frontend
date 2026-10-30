"use client";

import { useMemo } from "react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import {
  DataTable,
  DataTableSearch,
  useDataTableParams,
} from "@/features/data-table";
import { useWarehouseStock } from "../hooks/use-warehouses";
import type { WarehouseStockItem } from "../types";

const columnHelper = createServerColumnHelper<WarehouseStockItem>();

export function WarehouseItemsTab({ warehouseId }: { warehouseId: number }) {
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

  const { data, isLoading } = useWarehouseStock({
    warehouse_id: warehouseId,
    page,
    per_page: perPage,
    search: searchQuery,
  });

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("product_name", {
          header: "نام کالا",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("quantity", {
          header: "تعداد",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("barcode", {
          header: "بارکد",
          cell: (info) => <span dir="ltr">{info.getValue() || "—"}</span>,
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

  return (
    <div className="flex flex-col gap-4">
      <DataTableSearch
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="جست‌وجوی کالا..."
      />

      <div className="overflow-hidden rounded-xl border border-gray-200">
        <DataTable
          table={table}
          isLoading={isLoading}
          loadingMessage="در حال دریافت اقلام..."
          emptyMessage="کالایی یافت نشد."
        />
      </div>
    </div>
  );
}
