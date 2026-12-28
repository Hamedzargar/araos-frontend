"use client";

import { useMemo } from "react";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { LinkButton } from "@/components/ui/link-button";
import { Inquiry } from "../types";
import { InquiryStatusBadge } from "./inquiry-status-badge";

const columnHelper = createServerColumnHelper<Inquiry>();

interface InquiryTableProps {
  data: Inquiry[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  isLoading?: boolean;
}

export function InquiryTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  isLoading = false,
}: InquiryTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه درخواست",
          cell: (info) => {
            const row = info.row.original;
            return (
              <span dir="ltr" className="text-xs font-medium text-gray-700">
                {row.request_code ?? `#${row.id}`}
              </span>
            );
          },
        }),
        columnHelper.accessor("product", {
          header: "کالا",
          cell: (info) => {
            const product = info.getValue();
            return (
              product?.display_name ??
              product?.name ??
              `کالا #${info.row.original.product_id}`
            );
          },
        }),
        columnHelper.display({
          id: "suppliers",
          header: "تأمین‌کننده",
          cell: ({ row }) => {
            const suppliers = row.original.inquiry_suppliers ?? [];
            if (suppliers.length === 0) {
              return <span className="text-gray-400">—</span>;
            }
            const names = suppliers
              .slice(0, 2)
              .map((s) => s.supplier?.name ?? `#${s.supplier_id}`);
            return (
              <span className="text-xs text-gray-700">
                {names.join("، ")}
                {suppliers.length > 2 ? ` +${suppliers.length - 2}` : ""}
              </span>
            );
          },
        }),
        columnHelper.accessor("created_at", {
          header: "تاریخ ثبت",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "last_activity",
          header: "آخرین فعالیت",
          cell: ({ row }) => {
            const activity = row.original.last_activity;
            if (!activity) return <span className="text-gray-400">—</span>;
            return (
              <div className="flex flex-col gap-0.5 text-xs">
                <span className="font-medium text-gray-900">
                  {activity.message}
                </span>
                <span className="text-[10px] text-gray-500">{activity.at}</span>
              </div>
            );
          },
        }),
        columnHelper.accessor("status", {
          header: "وضعیت",
          cell: (info) => <InquiryStatusBadge status={info.getValue()} />,
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <LinkButton
              href={`/dashboard/inquiries/${row.original.id}`}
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
      loadingMessage="در حال دریافت لیست قیمت‌گذاری‌های خرید..."
      emptyMessage="قیمت‌گذاری خریدی یافت نشد."
    />
  );
}