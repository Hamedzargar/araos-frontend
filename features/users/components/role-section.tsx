"use client";

// features/users/components/role-section.tsx
import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/utils";
import {
  hasPermission,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useRoleMutations, useRoles } from "../hooks/use-roles";
import type { Role } from "../types/user.types";
import { RoleFormModal } from "./role-form-modal";

export function RoleSection() {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Role | null>(null);

  const { data, isLoading } = useRoles({ per_page: 100 });
  const { remove } = useRoleMutations();
  const { data: permissions } = usePermissions();
  const canManage = hasPermission(permissions, "admins.roles.assign");

  const roles = data?.data ?? [];

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (role: Role) => {
    setEditing(role);
    setFormOpen(true);
  };

  const handleDelete = (role: Role) => {
    if (!confirm(`حذف نقش «${role.label}»؟`)) return;
    remove.mutate(role.id, {
      onSuccess: () => toast.success("نقش حذف شد."),
      onError: (error) =>
        toast.error(getApiErrorMessage(error, "حذف نقش ناموفق بود.")),
    });
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <PageHeader
        title="نقش‌ها و مجوزها"
        description="تعریف نقش‌ها و تخصیص ماژول‌ها و مجوزها"
      />

      <div className="flex flex-wrap items-center justify-end gap-3">
        {canManage && (
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            نقش جدید
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200">
        {isLoading ? (
          <div className="flex h-40 items-center justify-center bg-white">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : roles.length === 0 ? (
          <p className="bg-white py-16 text-center text-sm text-gray-400">
            نقشی یافت نشد.
          </p>
        ) : (
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="p-4 font-bold text-gray-900">عنوان</th>
                  <th className="p-4 font-bold text-gray-900">نام</th>
                  <th className="p-4 font-bold text-gray-900">ماژول‌ها</th>
                  <th className="p-4 font-bold text-gray-900">مجوزها</th>
                  <th className="p-4 font-bold text-gray-900">ادمین‌ها</th>
                  <th className="p-4 text-center font-bold text-gray-900">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody>
                {roles.map((role) => (
                  <tr
                    key={role.id}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td className="p-4 font-medium text-gray-900">
                      {role.label}
                    </td>
                    <td
                      className="p-4 font-mono text-xs text-gray-600"
                      dir="ltr"
                    >
                      {role.name}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {(role.modules ?? []).map((moduleKey) => (
                          <Badge key={moduleKey} tone="blue">
                            {moduleKey}
                          </Badge>
                        ))}
                        {(role.modules ?? []).length === 0 && (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-gray-600">
                      {role.permissions_count ?? role.permissions?.length ?? 0}
                    </td>
                    <td className="p-4 text-gray-600">
                      {role.admins_count ?? 0}
                    </td>
                    <td className="p-4">
                      {canManage ? (
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEdit(role)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            ویرایش
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(role)}
                            disabled={remove.isPending}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            حذف
                          </Button>
                        </div>
                      ) : (
                        <span className="block text-center text-xs text-gray-400">
                          —
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {canManage && (
        <RoleFormModal
          open={formOpen}
          onClose={() => setFormOpen(false)}
          role={editing}
        />
      )}
    </div>
  );
}
