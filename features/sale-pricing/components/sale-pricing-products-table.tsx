"use client";

import { useMemo } from "react";

import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SalePricingProductRow } from "../types";
import { MoneyText } from "./money-text";
import { ProfitMargin } from "./profit-margin";
import { SaleStatusBadges } from "./sale-status-badges";

const columnHelper = createServerColumnHelper<SalePricingProductRow>();

interface SalePricingProductsTableProps {
  data: SalePricingProductRow[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onEdit: (row: SalePricingProductRow) => void;
  canEdit?: boolean;
  isLoading?: boolean;
}

export function SalePricingProductsTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onEdit,
  canEdit = true,
  isLoading = false,
}: SalePricingProductsTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("product", {
          header: "کالا",
          cell: (info) => {
            const product = info.getValue();
            return (
              <div className="flex flex-col items-start gap-0.5">
                <span className="text-sm font-medium text-gray-900">
                  {product?.name ?? `کالا #${info.row.original.product_id}`}
                </span>
                {product?.sku && (
                  <span className="text-xs text-gray-400" dir="ltr">
                    {product.sku}
                  </span>
                )}
                {info.row.original.need_sale_review && (
                  <Badge tone="amber">نیاز به بازبینی قیمت فروش</Badge>
                )}
              </div>
            );
          },
        }),
        columnHelper.accessor("bundles_count", {
          header: "محصولات مرتبط",
          cell: (info) => info.getValue() ?? 0,
        }),
        columnHelper.display({
          id: "supply_price",
          header: "قیمت تامین",
          cell: ({ row }) => (
            <MoneyText
              dollar={row.original.supply_price.dollar}
              rial={row.original.supply_price.rial}
            />
          ),
        }),
        columnHelper.display({
          id: "sale_price",
          header: "قیمت فروش",
          cell: ({ row }) => (
            <MoneyText
              dollar={row.original.sale_price.dollar}
              rial={row.original.sale_price.rial}
            />
          ),
        }),
        columnHelper.accessor("profit_margin", {
          header: "حاشیه سود",
          cell: (info) => <ProfitMargin value={info.getValue()} />,
        }),
        columnHelper.display({
          id: "sale_status",
          header: "وضعیت فروش",
          cell: ({ row }) => (
            <SaleStatusBadges
              active={
                row.original.sale_price.rial != null ||
                row.original.sale_price.dollar != null
              }
              needSaleReview={row.original.need_sale_review}
            />
          ),
        }),
        columnHelper.accessor("updated_at", {
          header: "آخرین تغییر",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => {
            const supply = row.original.supply_price;
            const hasSupplyPrice =
              supply.rial != null || supply.dollar != null;
            return (
              // sady: در بخش کالاها دکمه «اعمال قیمت»
              <Button
                type="button"
                variant="primary"
                size="sm"
                className="min-w-28 px-5"
                disabled={!hasSupplyPrice || !canEdit}
                onClick={() => onEdit(row.original)}
              >
                اعمال قیمت
              </Button>
            );
          },
        }),
      ]),
    [onEdit, canEdit]
  );

  const table = useServerTable({
    data,
    columns,
    totalRecords,
    pagination,
    sorting,
    onPaginationChange,
    onSortingChange,
  });

  return (
    <DataTable
      table={table}
      isLoading={isLoading}
      loadingMessage="در حال دریافت لیست کالاها..."
      emptyMessage="کالایی یافت نشد."
    />
  );
}
