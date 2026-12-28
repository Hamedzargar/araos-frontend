"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { LinkButton } from "@/components/ui/link-button";
import type { Bundle } from "@/features/bundles/types/bundle.types";
import { MIN_PROFIT_MARGIN } from "../types";
import { MoneyText } from "./money-text";
import { ProfitMargin } from "./profit-margin";
import { SaleStatusBadges } from "./sale-status-badges";

const columnHelper = createServerColumnHelper<Bundle>();

interface SalePricingBundlesTableProps {
  data: Bundle[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  isLoading?: boolean;
}

export function SalePricingBundlesTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  isLoading = false,
}: SalePricingBundlesTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("name", {
          header: "محصول",
          cell: (info) => (
            <Link
              href={`/dashboard/sale-pricing/bundles/${info.row.original.id}`}
              className="font-medium text-main-600 hover:underline"
            >
              {info.getValue()}
            </Link>
          ),
        }),
        columnHelper.accessor("products_count", {
          header: "تعداد کالا",
          cell: (info) => info.getValue() ?? 0,
        }),
        columnHelper.display({
          id: "net_price",
          header: "قیمت خالص/ارزی",
          cell: ({ row }) => (
            <MoneyText
              dollar={row.original.supply_price_dollar}
              rial={row.original.price != null ? Number(row.original.price) : null}
            />
          ),
        }),
        columnHelper.display({
          id: "sale_price",
          header: "قیمت فروش",
          cell: ({ row }) => (
            <MoneyText
              dollar={row.original.sale_price_dollar}
              rial={
                row.original.sale_price != null
                  ? Number(row.original.sale_price)
                  : null
              }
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
                row.original.profit_margin != null &&
                row.original.profit_margin >= MIN_PROFIT_MARGIN
              }
              needSaleReview={row.original.need_sale_review}
            />
          ),
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            // sady: در بخش محصولات دکمه «جزییات»
            <LinkButton
              href={`/dashboard/sale-pricing/bundles/${row.original.id}`}
              variant="primary"
              size="sm"
              className="min-w-24 px-5"
            >
              جزییات
            </LinkButton>
          ),
        }),
      ]),
    []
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
      loadingMessage="در حال دریافت لیست محصولات..."
      emptyMessage="محصولی یافت نشد."
    />
  );
}
