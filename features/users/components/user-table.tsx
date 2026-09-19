// features/users/components/user-table.tsx
"use client";

import { useMemo } from "react";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { Admin } from "../types/user.types";
import { DEPARTMENT_ROLE_LABELS } from "@/features/users/schemas/user.schema";
import { Eye, Edit, Pause, Play } from "lucide-react";

const columnHelper = createServerColumnHelper<Admin>();

export interface AdminTableProps {
  data: Admin[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onEdit?: (admin: Admin) => void;
  onSuspend?: (id: number) => void;
  onActivate?: (id: number) => void;
  onView?: (admin: Admin) => void;
  onPermissions?: (admin: Admin) => void;
  isLoading?: boolean;
}

export function AdminTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onEdit,
  onSuspend,
  onActivate,
  onView,
  onPermissions,
  isLoading = false,
}: AdminTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("full_name", {
          header: "نام کامل",
          cell: (info) => (
            <span className="font-medium text-gray-900">{info.getValue()}</span>
          ),
        }),
        columnHelper.accessor("email", {
          header: "ایمیل",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "departments",
          header: "واحدها و نقش‌ها",
          cell: ({ row }) => {
            const admin = row.original;
            if (!admin.department_roles?.length) return "—";
            return (
              <div className="space-y-1">
                {admin.department_roles.map((dept, index: number) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <span className="font-medium text-gray-900">{dept.department_name}</span>
                    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium bg-blue-100 text-blue-800">
                      {DEPARTMENT_ROLE_LABELS[dept.role]}
                    </span>
                  </div>
                ))}
              </div>
            );
          },
        }),
        columnHelper.accessor("status", {
          header: "وضعیت",
          cell: (info) => {
            const status = info.getValue();
            const isActive = status === "active";
            return (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                  isActive
                    ? "bg-green-100 text-green-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {isActive ? (
                  <>
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    فعال
                  </>
                ) : (
                  <>
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                    تعلیق شده
                  </>
                )}
              </span>
            );
          },
        }),
        columnHelper.display({
          id: "operations",
          header: "عملیات",
          cell: ({ row }) => {
            const admin = row.original;
            const isActive = admin.status === "active";
            return (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit?.(row.original)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                >
                  ویرایش
                </button>
                <button
                  type="button"
                  onClick={() => onPermissions?.(row.original)}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  مجوزها
                </button>
                {isActive && (
                  <button
                    type="button"
                    onClick={() => onSuspend?.(row.original.id)}
                    className="text-xs font-semibold text-amber-600 hover:text-amber-800"
                  >
                    تعلیق
                  </button>
                )}
                {!isActive && (
                  <button
                    type="button"
                    onClick={() => onActivate?.(row.original.id)}
                    className="text-xs font-semibold text-green-600 hover:text-green-800"
                  >
                    فعال‌سازی
                  </button>
                )}
              </div>
            );
          },
        }),
        columnHelper.display({
          id: "details",
          header: "جزییات",
          cell: ({ row }) => {
            return (
              <button
                type="button"
                onClick={() => onView?.(row.original)}
                className="text-xs font-semibold text-gray-600 hover:text-gray-900"
              >
                مشاهده
              </button>
            );
          },
        }),
      ]),
    [onEdit, onSuspend, onActivate, onView, onPermissions]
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
      loadingMessage="در حال دریافت لیست ادمین‌ها..."
      emptyMessage="ادمینی یافت نشد."
    />
  );
}