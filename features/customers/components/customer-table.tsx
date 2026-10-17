"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";
import { INDUSTRIES, enumLabel } from "@/lib/enums";
import type { Customer } from "../types";

const columnHelper = createServerColumnHelper<Customer>();

interface CustomerTableProps {
  data: Customer[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  isLoading?: boolean;
}

export function CustomerTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  isLoading = false,
}: CustomerTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("legal_name", {
          header: "مشتری/شرکت",
          cell: (info) => (
            <Link
              href={`/dashboard/crm/customers/${info.row.original.id}`}
              className="font-medium text-main-600 hover:underline"
            >
              {info.getValue()}
            </Link>
          ),
        }),
        columnHelper.accessor("trade_name", {
          header: "نام تجاری",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.accessor("industry", {
          header: "صنعت",
          cell: (info) => enumLabel(INDUSTRIES, info.getValue()),
        }),
        columnHelper.accessor("is_verified", {
          header: "وضعیت",
          cell: (info) =>
            info.getValue() ? (
              <Badge tone="green">تایید شده</Badge>
            ) : (
              <Badge tone="amber">ثبت نشده</Badge>
            ),
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => {
            const customer = row.original;
            return (
              <div className="flex items-center gap-2">
                <LinkButton
                  href={`/dashboard/crm/customers/${customer.id}`}
                  variant="ghost"
                  size="sm"
                  className="border border-gray-300"
                >
                  پروفایل
                </LinkButton>
                {customer.is_verified ? (
                  <LinkButton
                    href={`/dashboard/marketing/leads/create?customer_id=${customer.id}`}
                    variant="primary"
                    size="sm"
                  >
                    ثبت لید جدید
                  </LinkButton>
                ) : (
                  <LinkButton
                    href={`/dashboard/crm/customers/${customer.id}/edit`}
                    variant="primary"
                    size="sm"
                  >
                    ثبت شرکت
                  </LinkButton>
                )}
              </div>
            );
          },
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
      loadingMessage="در حال دریافت مشتریان..."
      emptyMessage="مشتری‌ای یافت نشد."
    />
  );
}
