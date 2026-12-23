"use client";

// features/users/components/role-form-modal.tsx
import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/utils";
import { useModules, useRoleMutations } from "../hooks/use-roles";
import type { Module, Role } from "../types/user.types";

interface RoleFormModalProps {
  open: boolean;
  onClose: () => void;
  role: Role | null;
}

export function RoleFormModal({ open, onClose, role }: RoleFormModalProps) {
  const { data: modulesData, isLoading: modulesLoading } = useModules();
  const { create, update } = useRoleMutations();

  const [name, setName] = useState(role?.name ?? "");
  const [label, setLabel] = useState(role?.label ?? "");
  const [description, setDescription] = useState(role?.description ?? "");
  const [modules, setModules] = useState<string[]>(role?.modules ?? []);
  const [permissions, setPermissions] = useState<string[]>(
    role?.permissions ?? []
  );

  // Reset the form when a different role is opened.
  const [prevRole, setPrevRole] = useState<Role | null | undefined>(undefined);
  if (role !== prevRole) {
    setPrevRole(role);
    setName(role?.name ?? "");
    setLabel(role?.label ?? "");
    setDescription(role?.description ?? "");
    setModules(role?.modules ?? []);
    setPermissions(role?.permissions ?? []);
  }

  const moduleList = modulesData?.modules ?? [];
  const validPermissionNames = new Set(
    moduleList.flatMap((module) =>
      module.permissions.map((permission) => permission.name)
    )
  );

  const toggleModule = (key: string) => {
    setModules((prev) =>
      prev.includes(key) ? prev.filter((m) => m !== key) : [...prev, key]
    );
  };

  const togglePermission = (permission: string) => {
    setPermissions((prev) =>
      prev.includes(permission)
        ? prev.filter((p) => p !== permission)
        : [...prev, permission]
    );
  };

  const toggleModulePermissions = (module: Module) => {
    const names = module.permissions.map((permission) => permission.name);
    const allSelected = names.every((name) => permissions.includes(name));
    setPermissions((prev) =>
      allSelected
        ? prev.filter((permission) => !names.includes(permission))
        : Array.from(new Set([...prev, ...names]))
    );
  };

  const pending = create.isPending || update.isPending;

  const handleSubmit = () => {
    if (!label.trim()) {
      toast.error("عنوان نقش را وارد کنید.");
      return;
    }
    if (!role && !name.trim()) {
      toast.error("نام نقش را وارد کنید.");
      return;
    }

    const onSuccess = () => {
      toast.success(role ? "نقش به‌روزرسانی شد." : "نقش ایجاد شد.");
      onClose();
    };
    const onError = (error: unknown) =>
      toast.error(getApiErrorMessage(error, "ذخیره نقش ناموفق بود."));

    // Drop stale permissions that are no longer in the catalog (e.g. removed
    // inquiries.* permissions) so re-saving a role does not 422.
    const validPermissions =
      moduleList.length > 0
        ? permissions.filter((permission) =>
            validPermissionNames.has(permission)
          )
        : permissions;

    if (role) {
      update.mutate(
        {
          id: role.id,
          payload: {
            label: label.trim(),
            description: description.trim() || null,
            modules,
            permissions: validPermissions,
          },
        },
        { onSuccess, onError }
      );
    } else {
      create.mutate(
        {
          name: name.trim(),
          label: label.trim(),
          description: description.trim() || null,
          modules,
          permissions: validPermissions,
        },
        { onSuccess, onError }
      );
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={role ? "ویرایش نقش" : "تعریف نقش جدید"}
      size="lg"
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="نام (انگلیسی) *">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!!role}
              placeholder="supplier-manager"
              dir="ltr"
            />
          </FormField>
          <FormField label="عنوان *">
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="مدیر تامین"
            />
          </FormField>
        </div>

        <FormField label="توضیحات">
          <Textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </FormField>

        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-900">
            ماژول‌ها و مجوزها
          </h3>
          {moduleList.length === 0 ? (
            <p className="text-xs text-gray-400">در حال دریافت ماژول‌ها...</p>
          ) : (
            moduleList.map((module) => {
              const moduleChecked = modules.includes(module.key);
              return (
                <div
                  key={module.key}
                  className="flex flex-col gap-2 border-t border-gray-100 pt-3 first:border-0 first:pt-0"
                >
                  <div className="flex items-center gap-2">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={moduleChecked}
                        onChange={() => toggleModule(module.key)}
                        className="h-4 w-4 rounded border-gray-300 text-main-600 focus:ring-main-500"
                      />
                      <span className="text-xs font-bold text-gray-800">
                        {module.label}
                      </span>
                      <span
                        className="font-mono text-[10px] text-gray-400"
                        dir="ltr"
                      >
                        {module.key}
                      </span>
                    </label>
                    {module.permissions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleModulePermissions(module)}
                        className="mr-auto text-[10px] font-medium text-main-600 hover:underline"
                      >
                        {module.permissions.every((permission) =>
                          permissions.includes(permission.name)
                        )
                          ? "حذف همه"
                          : "انتخاب همه"}
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {module.permissions.map((permission) => {
                      const checked = permissions.includes(permission.name);
                      return (
                        <label
                          key={permission.name}
                          className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-xs transition-colors ${
                            checked
                              ? "border-main-200 bg-main-50 text-main-700"
                              : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePermission(permission.name)}
                            className="h-4 w-4 rounded border-gray-300 text-main-600 focus:ring-main-500"
                          />
                          <span className="flex-1">{permission.label}</span>
                          <span
                            className="font-mono text-[10px] text-gray-400"
                            dir="ltr"
                          >
                            {permission.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={pending || modulesLoading}
          >
            {pending ? "در حال ذخیره..." : "ذخیره نقش"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
