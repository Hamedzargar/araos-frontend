// features/users/components/user-view-modal.tsx
"use client";

import { User } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Admin } from "../types/user.types";
import { DEPARTMENT_ROLE_LABELS } from "@/features/users/schemas/user.schema";
import { cn, sanitizeEmail } from "@/lib/utils";

interface UserViewModalProps {
  open: boolean;
  onClose: () => void;
  user: Admin | null;
}

export function UserViewModal({ open, onClose, user }: UserViewModalProps) {
  if (!user) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="مشاهده ادمین"
      size="lg"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-main-100 flex items-center justify-center">
            <User className="h-8 w-8 text-main-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">{user.full_name || `${user.first_name} ${user.last_name}`}</h3>
            <p className="text-sm text-gray-500">#{user.id}</p>
          </div>
          <span className={cn(
            "ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium",
            user.status === "active"
              ? "bg-green-100 text-green-800"
              : "bg-gray-100 text-gray-800"
          )}>
            {user.status === "active" ? (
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
        </div>

        <div className="rounded-xl border border-gray-200 p-5 space-y-4">
          <h3 className="text-base font-semibold text-gray-900">اطلاعات اصلی</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-gray-500">نام</label>
              <p className="font-medium text-gray-900">{user.first_name}</p>
            </div>
            <div>
              <label className="text-xs text-gray-500">نام خانوادگی</label>
              <p className="font-medium text-gray-900">{user.last_name}</p>
            </div>
            <div>
              <label className="text-xs text-gray-500">ایمیل</label>
                <p className="font-medium text-gray-900">{sanitizeEmail(user.email) || "—"}</p>
            </div>
            <div>
              <label className="text-xs text-gray-500">تلفن</label>
              <p className="font-medium text-gray-900">{user.phone || "—"}</p>
            </div>
            <div>
              <label className="text-xs text-gray-500">وضعیت</label>
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium">
                {user.status === "active" ? "فعال" : "تعلیق شده"}
              </span>
            </div>
          </div>
        </div>

        {/* Department Roles */}
        <div className="rounded-xl border border-gray-200 p-5 space-y-4">
          <h3 className="text-base font-semibold text-gray-900">تخصیص واحدها و نقش‌ها</h3>
          {user.department_roles?.length ? (
            <div className="space-y-3">
              {user.department_roles.map((dr, index: number) => (
                <div key={index} className="rounded-lg border border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="font-medium text-gray-900">{dr.department_name}</p>
                        <p className="text-xs text-gray-500">
                          {DEPARTMENT_ROLE_LABELS[dr.role]}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-sm text-gray-400 py-4">هیچ واحدی تخصیص داده نشده است</p>
          )}
        </div>

        {/* Direct Permissions */}
        {user.direct_permissions?.length ? (
          <div className="rounded-xl border border-gray-200 p-5 space-y-4">
            <h3 className="text-base font-semibold text-gray-900">مجوزهای مستقیم</h3>
            <div className="flex flex-wrap gap-2">
              {user.direct_permissions.map((permission) => (
                <span
                  key={permission}
                  className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800"
                >
                  {permission}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {/* Timestamps */}
        <div className="rounded-xl border border-gray-200 p-5 space-y-2">
          <h3 className="text-base font-semibold text-gray-900">زمان‌ها</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-gray-500">تاریخ ایجاد</label>
              <p className="font-medium text-gray-900">{user.created_at ? new Date(user.created_at).toLocaleDateString("fa-IR") : "—"}</p>
            </div>
            <div>
              <label className="text-xs text-gray-500">آخرین بروزرسانی</label>
              <p className="font-medium text-gray-900">{user.updated_at ? new Date(user.updated_at).toLocaleDateString("fa-IR") : "—"}</p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}