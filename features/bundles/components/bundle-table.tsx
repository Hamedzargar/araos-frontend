"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Archive, ArchiveRestore } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { formatPrice } from "@/lib/utils";
import type { Bundle } from "../types/bundle.types";

const columnHelper = createServerColumnHelper<Bundle>();

interface BundleTableProps {
  data: Bundle[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onArchive?: (id: number, archive: boolean) => void;
  onDelete?: (id: number) => void;
  /** Whether the current admin may manage (edit/archive/delete) this bundle. */
  canManageBundle?: (bundle: Bundle) => boolean;
  isSuperAdmin?: boolean;
  isArchivedView?: boolean;
  isLoading?: boolean;
}

export function BundleTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onArchive,
  onDelete,
  canManageBundle,
  isSuperAdmin = false,
  isArchivedView = false,
  isLoading = false,
}: BundleTableProps) {
  const [pending, setPending] = useState<{
    id: number;
    name: string;
    archive: boolean;
  } | null>(null);

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("name", {
          header: "نام محصول",
          cell: (info) => (
            <Link
              href={`/dashboard/bundles/${info.row.original.id}`}
              className="font-medium text-main-600 hover:underline"
            >
              {info.getValue()}
            </Link>
          ),
        }),
        columnHelper.accessor("bundle_category", {
          header: "دسته‌بندی",
          cell: (info) => info.getValue()?.name ?? "—",
        }),
        columnHelper.display({
          id: "creator",
          header: "مالک",
          cell: ({ row }) =>
            row.original.creator?.full_name ??
            (row.original.created_by != null
              ? `#${row.original.created_by}`
              : "—"),
        }),
        columnHelper.accessor("bundle_price", {
          header: "قیمت",
          cell: (info) => {
            const value = info.getValue();
            return value != null ? `${formatPrice(value)} ریال` : "—";
          },
        }),
        columnHelper.accessor("bundle_sepidar_code", {
          header: "کد سپیدار",
          cell: (info) =>
            info.getValue() ? (
              <code
                className="rounded bg-gray-100 px-1.5 py-0.5 text-xs"
                dir="ltr"
              >
                {info.getValue()}
              </code>
            ) : (
              "—"
            ),
        }),
        columnHelper.accessor("lead_time_normal", {
          header: "تامین عادی",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.accessor("lead_time_vip", {
          header: "تامین VIP",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => {
            const bundle = row.original;
            const canManage = canManageBundle?.(bundle) ?? true;
            const isActive = !bundle.is_archived;
            return (
              <div className="flex items-center gap-1">
                <ActionIcon
                  icon={Eye}
                  label="مشاهده"
                  tone="blue"
                  href={`/dashboard/bundles/${bundle.id}`}
                />
                {canManage && (
                  <ActionIcon
                    icon={Pencil}
                    label="ویرایش"
                    tone="blue"
                    href={`/dashboard/bundles/${bundle.id}/edit`}
                  />
                )}
                {canManage && onArchive && (
                  <ActionIcon
                    icon={isActive ? Archive : ArchiveRestore}
                    label={isActive ? "بایگانی" : "خروج از بایگانی"}
                    tone={isActive ? "amber" : "green"}
                    onClick={() =>
                      setPending({
                        id: bundle.id,
                        name: bundle.name,
                        archive: isActive,
                      })
                    }
                  />
                )}
                {isSuperAdmin && isArchivedView && onDelete && (
                  <ActionIcon
                    icon={Trash2}
                    label="حذف"
                    tone="red"
                    disabled={!bundle.is_archived}
                    onClick={() => onDelete(bundle.id)}
                  />
                )}
              </div>
            );
          },
        }),
      ]),
    [onArchive, onDelete, canManageBundle, isSuperAdmin, isArchivedView]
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
    <>
      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت لیست محصولات..."
        emptyMessage="محصولی یافت نشد."
      />

      <Modal
        open={!!pending}
        onClose={() => setPending(null)}
        title={pending?.archive ? "بایگانی کردن محصول" : "خروج از بایگانی"}
        description={pending?.name}
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            {pending?.archive
              ? "با بایگانی کردن، این محصول از دسترس خارج می‌شود. ادامه می‌دهید؟"
              : "با خروج از بایگانی، این محصول دوباره در دسترس قرار می‌گیرد. ادامه می‌دهید؟"}
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setPending(null)}>
              انصراف
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (pending) onArchive?.(pending.id, pending.archive);
                setPending(null);
              }}
            >
              تایید
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
