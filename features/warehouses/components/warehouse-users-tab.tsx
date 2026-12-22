"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import {
  DataTable,
  DataTableSearch,
  useDataTableParams,
} from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/utils";
import {
  useWarehouseUserMutations,
  useWarehouseUsers,
} from "../hooks/use-warehouses";
import type { WarehouseUser } from "../types";
import { AssignUserModal } from "./assign-user-modal";

const columnHelper = createServerColumnHelper<WarehouseUser>();

export function WarehouseUsersTab({
  warehouseId,
  canManage = true,
}: {
  warehouseId: number;
  canManage?: boolean;
}) {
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

  const { data, isLoading } = useWarehouseUsers(warehouseId, {
    page,
    per_page: perPage,
    search: searchQuery,
  });
  const { unassign } = useWarehouseUserMutations(warehouseId);
  const [modalOpen, setModalOpen] = useState(false);

  const handleUnassign = (user: WarehouseUser) => {
    if (!canManage) return;
    if (confirm(`آیا از حذف «${user.name}» از این انبار اطمینان دارید؟`)) {
      unassign.mutate(user.id, {
        onSuccess: () => toast.success("کاربر حذف شد"),
        onError: (error) => toast.error(getApiErrorMessage(error)),
      });
    }
  };

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("name", {
          header: "نام کاربر",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("phone", {
          header: "شماره تماس",
          cell: (info) => (
            <span dir="ltr">{info.getValue() || "—"}</span>
          ),
        }),
        ...(canManage
          ? [
              columnHelper.display({
                id: "actions",
                header: "عملیات",
                cell: ({ row }) => (
                  <ActionIcon
                    icon={Trash2}
                    label="حذف"
                    tone="red"
                    onClick={() => handleUnassign(row.original)}
                  />
                ),
              }),
            ]
          : []),
      ]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canManage]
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی کاربر..."
        />
        {canManage && (
          <Button
            variant="default"
            size="sm"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="h-4 w-4" />
            افزودن کاربر
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200">
        <DataTable
          table={table}
          isLoading={isLoading}
          loadingMessage="در حال دریافت کاربران..."
          emptyMessage="کاربری یافت نشد."
        />
      </div>

      {canManage && (
        <AssignUserModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          warehouseId={warehouseId}
        />
      )}
    </div>
  );
}
