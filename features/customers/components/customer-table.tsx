"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { toast } from "react-toastify";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { INDUSTRIES, enumLabel } from "@/lib/enums";
import {
  canManageCustomers,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useCustomerMutations } from "../hooks/use-customers";
import type { Customer } from "../types";
import { CustomerAddLeadButton } from "./customer-add-lead-button";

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
  const { activateCustomer, deactivateCustomer } = useCustomerMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageCustomers(permissions);

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.display({
          id: "customer",
          header: "مشتری/شرکت",
          cell: ({ row }) => (
            <div>
              <Link
                href={`/dashboard/crm/customers/${row.original.id}`}
                className="font-medium text-main-600 hover:underline"
              >
                {row.original.trade_name ?? row.original.legal_name}
              </Link>
              {row.original.crm_assigned_units &&
                row.original.crm_assigned_units.length > 0 && (
                  <p className="mt-1 text-[11px] text-gray-500">
                    واحد تخصیص‌یافته:{" "}
                    {row.original.crm_assigned_units
                      .map(
                        (unit) =>
                          unit.organization_unit_label ??
                          unit.organization_unit
                      )
                      .join("، ")}
                  </p>
                )}
            </div>
          ),
        }),
        columnHelper.accessor("legal_name", {
          header: "نام حقوقی",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.accessor("industry", {
          header: "صنعت",
          cell: (info) => enumLabel(INDUSTRIES, info.getValue()),
        }),
        columnHelper.accessor("is_active", {
          header: "وضعیت",
          cell: (info) =>
            info.getValue() ? (
              <Badge tone="green">فعال</Badge>
            ) : (
              <Badge tone="red">غیرفعال</Badge>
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
                <CustomerAddLeadButton customerId={customer.id} />
                {canManage &&
                  (customer.is_active ? (
                    <>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() =>
                          deactivateCustomer.mutate(customer.id, {
                            onSuccess: () => toast.success("مشتری غیرفعال شد"),
                            onError: () => toast.error("خطا در غیرفعال‌سازی"),
                          })
                        }
                        disabled={deactivateCustomer.isPending}
                      >
                        غیرفعال
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        activateCustomer.mutate(customer.id, {
                          onSuccess: () => toast.success("مشتری فعال شد"),
                          onError: () => toast.error("خطا در فعال‌سازی"),
                        })
                      }
                      disabled={activateCustomer.isPending}
                    >
                      فعال‌سازی
                    </Button>
                  ))}
              </div>
            );
          },
        }),
      ]),
    [activateCustomer, deactivateCustomer, canManage]
  );

  const table = useServerTable({
    data,
    columns,
    totalRecords,
    pagination,
    onPaginationChange,
    sorting,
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
