"use client";

import { useState } from "react";
import { BadgeDollarSign, List } from "lucide-react";
import {
  DataTableSearch,
  DataTableViewToggle,
  useDataTableParams,
} from "@/features/data-table";
import {
  canManageSalePricing,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useSalePricingProducts } from "../hooks/use-sale-pricing";
import type { SalePricingProductRow } from "../types";
import { SalePricingProductsTable } from "./sale-pricing-products-table";
import { SalePriceModal } from "./sale-price-modal";

/** Products tab — one row per product inquiry with supply/sale prices. */
export function ProductsTab() {
  const { data: permissions } = usePermissions();
  const canManage = canManageSalePricing(permissions);
  const [pricedOnly, setPricedOnly] = useState(false);
  const [selectedRow, setSelectedRow] = useState<SalePricingProductRow | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const {
    page,
    perPage,
    sortBy,
    sortDir,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useSalePricingProducts({
    page,
    per_page: perPage,
    sort_by: sortBy,
    sort_dir: sortDir,
    search: searchQuery,
    priced_only: pricedOnly,
  });

  const handleTogglePricedOnly = () => {
    setPricedOnly((prev) => !prev);
    if (pagination.pageIndex !== 0) {
      handlePaginationChange({ ...pagination, pageIndex: 0 });
    }
  };

  const handleEdit = (row: SalePricingProductRow) => {
    if (!canManage) return;
    setSelectedRow(row);
    setModalOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی کالا..."
        />
        <DataTableViewToggle
          isTrash={pricedOnly}
          onToggle={handleTogglePricedOnly}
          activeLabel="نمایش همه کالاها"
          inactiveLabel="فقط قیمت‌گذاری‌شده"
          activeIcon={List}
          inactiveIcon={BadgeDollarSign}
          activeClassName="border-main-300 bg-main-50 text-main-700 hover:bg-main-100"
          inactiveClassName="border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
        />
      </div>

      <SalePricingProductsTable
        data={data?.data ?? []}
        totalRecords={data?.meta?.total ?? 0}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        onEdit={handleEdit}
        canEdit={canManage}
        isLoading={isLoading}
      />

      <SalePriceModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        row={selectedRow}
      />
    </div>
  );
}
