"use client";

import { useState } from "react";
import { StatCard } from "@/components/ui/stat-card";
import {
  DataTableSearch,
  useDataTableParams,
} from "@/features/data-table";
import {
  canManageSalePricing,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useSalePricingProducts,
  useSalePricingStats,
} from "../hooks/use-sale-pricing";
import type { SalePricingProductRow } from "../types";
import { SalePricingProductsTable } from "./sale-pricing-products-table";
import { SalePriceModal } from "./sale-price-modal";

// sady: فیلترهای وضعیت کالاها برای کارت‌های بالای جدول
type ProductStatusFilter = "all" | "priced" | "unpriced" | "review";

/** Products tab — one row per product inquiry with supply/sale prices. */
export function ProductsTab() {
  const { data: permissions } = usePermissions();
  const canManage = canManageSalePricing(permissions);
  const [statusFilter, setStatusFilter] = useState<ProductStatusFilter>("all");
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

  const { data: stats } = useSalePricingStats();

  const { data, isLoading } = useSalePricingProducts({
    page,
    per_page: perPage,
    sort_by: sortBy,
    sort_dir: sortDir,
    search: searchQuery,
    ...(statusFilter === "priced" ? { priced_only: true } : {}),
    ...(statusFilter === "unpriced" ? { unpriced_only: true } : {}),
    ...(statusFilter === "review" ? { need_sale_review: true } : {}),
  });

  const handleStatusChange = (next: ProductStatusFilter) => {
    setStatusFilter(next);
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
      {/* sady: کارت‌های وضعیت کالاها — کلیک روی هر کارت فیلتر را تغییر می‌دهد */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="کل"
          value={stats?.products.total ?? 0}
          tone="blue"
          onClick={() => handleStatusChange("all")}
          active={statusFilter === "all"}
        />
        <StatCard
          label="قیمت‌گذاری‌شده (فعال)"
          value={stats?.products.priced ?? 0}
          tone="green"
          onClick={() => handleStatusChange("priced")}
          active={statusFilter === "priced"}
        />
        <StatCard
          label="قیمت‌گذاری‌نشده (غیرفعال)"
          value={stats?.products.unpriced ?? 0}
          tone="red"
          onClick={() => handleStatusChange("unpriced")}
          active={statusFilter === "unpriced"}
        />
        <StatCard
          label="نیاز به بازبینی قیمت فروش"
          value={stats?.products.need_review ?? 0}
          tone="amber"
          onClick={() => handleStatusChange("review")}
          active={statusFilter === "review"}
        />
      </div>

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی کالا..."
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
