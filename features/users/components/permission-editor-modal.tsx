// features/users/components/permission-editor-modal.tsx
"use client";

import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { RotateCcw } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Admin, AdminPermissions } from "@/features/users/types/user.types";
import { DEPARTMENT_ROLE_LABELS } from "@/features/users/schemas/user.schema";
import { useAdminPermissions, useAdminPermissionMutations, usePermissions } from "@/features/users/hooks/use-users";

interface PermissionEditorModalProps {
  open: boolean;
  onClose: () => void;
  admin: Admin | null;
}

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message || "خطایی رخ داد. دوباره تلاش کنید."
  );
}

export function PermissionEditorModal({ open, onClose, admin }: PermissionEditorModalProps) {
  const { data: permissionsData } = usePermissions();
  const { data: adminPermissions, isLoading } = useAdminPermissions(admin?.id ?? 0);
  const { savePermissions, syncPermissions } = useAdminPermissionMutations();

  const [selectedDirect, setSelectedDirect] = useState<string[]>([]);
  const [prevPermissions, setPrevPermissions] = useState<AdminPermissions | undefined>(undefined);

  if (adminPermissions !== prevPermissions) {
    setPrevPermissions(adminPermissions);
    setSelectedDirect(adminPermissions?.direct_permissions ?? []);
  }

  const allPermissions = useMemo(
    () => (permissionsData?.data ?? []).map((p) => p.name),
    [permissionsData]
  );

  const togglePermission = (name: string) => {
    setSelectedDirect((prev) =>
      prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]
    );
  };

  const handleSave = () => {
    if (!admin) return;
    savePermissions.mutate(
      { id: admin.id, direct_permissions: selectedDirect },
      {
        onSuccess: () => {
          toast.success("مجوزهای مستقیم با موفقیت ذخیره شد");
          onClose();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      }
    );
  };

  const handleSync = () => {
    if (!admin) return;
    if (!confirm("با همگام‌سازی، همه مجوزهای مستقیم حذف شده و فقط مجوزهای نقش واحد باقی می‌ماند. ادامه می‌دهید؟")) {
      return;
    }
    syncPermissions.mutate(admin.id, {
      onSuccess: () => {
        toast.success("مجوزها با نقش واحد همگام شد");
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ویرایش مجوزها"
      description={admin ? `${admin.full_name || `${admin.first_name} ${admin.last_name}`} — #${admin.id}` : undefined}
      size="lg"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-xs text-amber-800">
            مجوزهای نقش واحد به‌صورت خودکار به ادمین داده می‌شود و قابل حذف نیست. مجوزهای مستقیم فقط افزوده‌های سفارشی هستند.
          </p>
          <Button variant="ghost" size="sm" onClick={handleSync} disabled={syncPermissions.isPending}>
            <RotateCcw className="h-3.5 w-3.5" />
            {syncPermissions.isPending ? "در حال همگام‌سازی..." : "همگام‌سازی با نقش پیش‌فرض"}
          </Button>
        </div>

        {/* Inherited role permissions (read-only) */}
        <div className="space-y-4 rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900">مجوزهای نقش واحد (ارث‌بری شده)</h3>
          {isLoading ? (
            <p className="text-sm text-gray-400">در حال دریافت...</p>
          ) : adminPermissions?.departments?.length ? (
            <div className="space-y-3">
              {adminPermissions.departments.map((dept) => (
                <div key={dept.department_id} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">{dept.department_name}</span>
                    <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800">
                      {DEPARTMENT_ROLE_LABELS[dept.role]}
                    </span>
                  </div>
                  {dept.role_permissions?.length ? (
                    <div className="flex flex-wrap gap-1.5">
                      {dept.role_permissions.map((permission) => (
                        <span
                          key={permission}
                          className="inline-flex items-center rounded-full bg-white px-2.5 py-0.5 text-xs text-gray-600 ring-1 ring-gray-200"
                        >
                          {permission}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400">مجوزی برای این نقش تعریف نشده است</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">واحدی به این ادمین تخصیص داده نشده است</p>
          )}
        </div>

        {/* Custom direct permissions (toggleable) */}
        <div className="space-y-4 rounded-xl border border-gray-200 p-5">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">مجوزهای مستقیم (سفارشی)</h3>
            <p className="mt-0.5 text-xs text-gray-500">
              افزوده‌های فردی روی مجوزهای نقش واحد. با ذخیره، لیست زیر به‌صورت کامل جایگزین می‌شود.
            </p>
          </div>
          {isLoading ? (
            <p className="text-sm text-gray-400">در حال دریافت...</p>
          ) : allPermissions.length ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {allPermissions.map((permission) => {
                const checked = selectedDirect.includes(permission);
                const inherited = adminPermissions?.departments?.some((dept) =>
                  dept.role_permissions?.includes(permission)
                );
                return (
                  <label
                    key={permission}
                    className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors ${
                      checked
                        ? "border-main-200 bg-main-50 text-main-700"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePermission(permission)}
                      className="h-4 w-4 rounded border-gray-300 text-main-600 focus:ring-main-500"
                    />
                    <span className="flex-1">{permission}</span>
                    {inherited && (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-500">
                        ارث‌بری شده
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-400">مجوزی برای انتخاب وجود ندارد</p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button type="button" onClick={handleSave} disabled={savePermissions.isPending}>
            {savePermissions.isPending ? "در حال ذخیره..." : "ذخیره مجوزها"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}