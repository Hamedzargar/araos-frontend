"use client";

import { useMemo, useState } from "react";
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
import { Modal } from "@/components/ui/modal";
import {
  canManageShowroomSlots,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { SHOWROOM_SLOT_STATUSES, enumLabel } from "@/lib/enums";
import {
  useShowroomSlotMutations,
  useShowroomSlots,
} from "../hooks/use-showroom-slots";
import type { ShowroomSlot } from "../types";
import { ShowroomSlotForm } from "./showroom-slot-form";

const columnHelper = createServerColumnHelper<ShowroomSlot>();

function statusTone(status: string): "green" | "blue" | "amber" | "gray" {
  if (status === "available") return "green";
  if (status === "booked") return "blue";
  if (status === "reserved") return "amber";
  return "gray";
}

export function ShowroomSlotSection() {
  const {
    page,
    perPage,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useShowroomSlots({ page, per_page: perPage });
  const { remove } = useShowroomSlotMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageShowroomSlots(permissions);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ShowroomSlot | null>(null);

  const handleDelete = (id: number) => {
    if (confirm("آیا از حذف این اسلات اطمینان دارید؟")) {
      remove.mutate(id, {
        onSuccess: () => toast.success("اسلات حذف شد"),
        onError: () => toast.error("خطا در حذف اسلات"),
      });
    }
  };

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("date", {
          header: "تاریخ",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("start_time", {
          header: "شروع",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("end_time", {
          header: "پایان",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("status", {
          header: "وضعیت",
          cell: (info) => (
            <Badge tone={statusTone(info.getValue())}>
              {enumLabel(SHOWROOM_SLOT_STATUSES, info.getValue())}
            </Badge>
          ),
        }),
        ...(canManage
          ? [
              columnHelper.display({
                id: "actions",
                header: "عملیات",
                cell: ({ row }) => (
                  <div className="flex items-center gap-1">
                    <ActionIcon
                      icon={Pencil}
                      label="ویرایش"
                      tone="blue"
                      onClick={() => {
                        setEditing(row.original);
                        setModalOpen(true);
                      }}
                    />
                    <ActionIcon
                      icon={Trash2}
                      label="حذف"
                      tone="red"
                      onClick={() => handleDelete(row.original.id)}
                    />
                  </div>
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
    <div className="w-full space-y-6">
      <PageHeader
        title="اسلات‌های نمایشگاه"
        description="مدیریت زمان‌های قابل رزرو بازدید نمایشگاه"
      >
        {canManage && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            اسلات جدید
          </Button>
        )}
      </PageHeader>

      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت اسلات‌ها..."
        emptyMessage="اسلاتی یافت نشد."
      />

      {canManage && (
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editing ? "ویرایش اسلات" : "اسلات جدید"}
        >
          <ShowroomSlotForm
            initialData={editing}
            onDone={() => setModalOpen(false)}
          />
        </Modal>
      )}
    </div>
  );
}
