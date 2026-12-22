"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  useDataTableParams,
  DataTableSearch,
} from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Modal } from "@/components/ui/modal";
import {
  can,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  COLOR_QUERY_KEYS,
  useColors,
  useColorMutations,
} from "../hooks/use-colors";
import type { ColorFormValues } from "../schemas/color.schema";
import type { Color } from "../types";
import { ColorTable } from "./color-table";
import { ColorForm } from "./color-form";
import { formatApiError } from "@/lib/api-error";

type StatusFilter = "all" | "active" | "inactive";

const STATUS_FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "همه وضعیت‌ها" },
  { value: "active", label: "فعال" },
  { value: "inactive", label: "غیرفعال" },
];

export function ColorSection() {
  const { createColor, updateColor, deleteColor } = useColorMutations();
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "products.settings.manage");
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingColor, setEditingColor] = useState<Color | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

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
  } = useDataTableParams({ defaultSortBy: "id", defaultPageSize: 100 });

  const { data: colorData, isLoading } = useColors({
    page,
    per_page: perPage,
    sort_by: sortBy as "id" | "name" | "created_at",
    sort_dir: sortDir,
    search: searchQuery,
    ...(statusFilter === "all" ? {} : { is_active: statusFilter === "active" }),
  });

  const rows = colorData?.data || [];
  const totalRecords = colorData?.meta?.total ?? rows.length;

  const closeModal = () => {
    setModalOpen(false);
    setEditingColor(null);
  };

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: COLOR_QUERY_KEYS.all });
    closeModal();
  };

  const handleDelete = (id: number) => {
    if (!canManage) return;
    if (confirm("آیا از حذف این رنگ اطمینان دارید؟")) {
      deleteColor.mutate(id, {
        onSuccess: () => toast.success("رنگ با موفقیت حذف شد"),
        onError: (e) => toast.error(formatApiError(e)),
      });
    }
  };

  const handleSubmit = (values: ColorFormValues) => {
    if (!canManage) return;
    if (editingColor) {
      updateColor.mutate(
        { id: editingColor.id, payload: values },
        {
          onSuccess: () => {
            toast.success("رنگ با موفقیت بروزرسانی شد");
            refresh();
          },
          onError: (e) => toast.error(formatApiError(e)),
        }
      );
    } else {
      createColor.mutate(values, {
        onSuccess: () => {
          toast.success("رنگ با موفقیت ایجاد شد");
          refresh();
        },
        onError: (e) => toast.error(formatApiError(e)),
      });
    }
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="مدیریت رنگ‌ها"
        description="رنگ‌های قابل تخصیص به مدل‌های محصول"
      >
        {canManage && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
          >
            <Plus className="h-4 w-4" />
            افزودن رنگ
          </button>
        )}
      </PageHeader>

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی رنگ‌ها..."
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
        >
          {STATUS_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <ColorTable
        data={rows}
        totalRecords={totalRecords}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        onEdit={
          canManage
            ? (color) => {
                setEditingColor(color);
                setModalOpen(true);
              }
            : undefined
        }
        onDelete={canManage ? handleDelete : undefined}
        isLoading={isLoading}
      />

      {canManage && (
        <Modal
          open={modalOpen}
          onClose={closeModal}
          title={editingColor ? "ویرایش رنگ" : "افزودن رنگ"}
          description={editingColor?.name}
        >
          <ColorForm
            initialData={editingColor}
            onSubmit={handleSubmit}
            isLoading={createColor.isPending || updateColor.isPending}
          />
        </Modal>
      )}
    </div>
  );
}