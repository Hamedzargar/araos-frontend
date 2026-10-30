"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable, useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/utils";
import { useWarehouses, useWarehouseMutations } from "../hooks/use-warehouses";
import type { Warehouse } from "../types";

const columnHelper = createServerColumnHelper<Warehouse>();

export function WarehouseSection() {
  const router = useRouter();
  const {
    page,
    perPage,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useWarehouses({ page, per_page: perPage });
  const { remove } = useWarehouseMutations();

  const handleDelete = (warehouse: Warehouse) => {
    if (confirm(`آیا از حذف «${warehouse.name}» اطمینان دارید؟`)) {
      remove.mutate(warehouse.id, {
        onSuccess: () => toast.success("انبار حذف شد"),
        onError: (error) => toast.error(getApiErrorMessage(error)),
      });
    }
  };

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("name", {
          header: "نام انبار",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("address", {
          header: "آدرس",
          cell: (info) => info.getValue() || "—",
        }),
        columnHelper.accessor("is_main", {
          header: "انبار اصلی",
          cell: (info) =>
            info.getValue() ? <Badge tone="blue">اصلی</Badge> : "—",
        }),
        columnHelper.accessor("is_active", {
          header: "وضعیت",
          cell: (info) => (
            <Badge tone={info.getValue() ? "green" : "gray"}>
              {info.getValue() ? "فعال" : "غیرفعال"}
            </Badge>
          ),
        }),
        columnHelper.accessor("stock_count", {
          header: "اقلام",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("users_count", {
          header: "کاربران",
          cell: (info) => info.getValue(),
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <div className="flex items-center gap-1">
              <ActionIcon
                icon={Pencil}
                label="ویرایش"
                tone="blue"
                onClick={() =>
                  router.push(`/dashboard/warehouses/${row.original.id}/edit`)
                }
              />
              <ActionIcon
                icon={Trash2}
                label="حذف"
                tone="red"
                onClick={() => handleDelete(row.original)}
              />
            </div>
          ),
        }),
      ]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    <div className="w-full space-y-6">
      <PageHeader
        title="انبارها"
        description="مدیریت انبارها، اقلام موجود و کاربران هر انبار"
      >
        <Button
          variant="primary"
          size="sm"
          onClick={() => router.push("/dashboard/warehouses/create")}
        >
          <Plus className="h-4 w-4" />
          انبار جدید
        </Button>
      </PageHeader>

      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت انبارها..."
        emptyMessage="انباری یافت نشد."
      />
    </div>
  );
}
