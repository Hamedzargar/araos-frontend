// features/users/components/user-form-modal.tsx
"use client";

import { useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FIELD_LIMITS, onlyDigits, sanitizeEmail } from "@/lib/utils";
import {
  adminFormSchema,
  AdminFormValues,
} from "@/features/users/schemas/user.schema";
import { useRoles } from "@/features/users/hooks/use-roles";
import { Admin } from "@/features/users/types/user.types";

interface UserFormModalProps {
  open: boolean;
  onClose: () => void;
  editingUser: Admin | null;
  onSubmit: (values: AdminFormValues) => void;
  isLoading: boolean;
  departments: { id: number; name: string }[];
}

export function UserFormModal({
  open,
  onClose,
  editingUser,
  onSubmit,
  isLoading,
  departments,
}: UserFormModalProps) {
  const formMethods = useForm<AdminFormValues>({
    resolver: zodResolver(adminFormSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      status: "active",
      password: "",
      password_confirmation: "",
      roles: [],
      departments: [],
    },
  });

  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = formMethods;
  const { data: rolesData } = useRoles({ per_page: 100 });
  const roles = rolesData?.data ?? [];

  useEffect(() => {
    if (editingUser) {
      formMethods.reset({
        first_name: editingUser.first_name,
        last_name: editingUser.last_name,
        email: sanitizeEmail(editingUser.email),
        phone: editingUser.phone ?? "",
        status: editingUser.status,
        password: "",
        password_confirmation: "",
        roles: (editingUser.roles ?? []).map((role) =>
          typeof role === "string" ? role : role.name
        ),
        departments: (
          editingUser.departments ??
          editingUser.department_roles?.map((dr) => dr.department_id) ??
          []
        ).map((dept) => (typeof dept === "number" ? dept : dept.id)),
      });
    } else {
      formMethods.reset({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        status: "active",
        password: "",
        password_confirmation: "",
        roles: [],
        departments: [],
      });
    }
  }, [editingUser, formMethods]);

  const selectedRoles = watch("roles") ?? [];
  const selectedDepartments = watch("departments") ?? [];

  const toggleRole = (name: string) => {
    setValue(
      "roles",
      selectedRoles.includes(name)
        ? selectedRoles.filter((role) => role !== name)
        : [...selectedRoles, name],
      { shouldDirty: true }
    );
  };

  const toggleDepartment = (id: number) => {
    setValue(
      "departments",
      selectedDepartments.includes(id)
        ? selectedDepartments.filter((dept) => dept !== id)
        : [...selectedDepartments, id],
      { shouldDirty: true }
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingUser ? "ویرایش ادمین" : "تعریف ادمین جدید"}
      size="lg"
    >
      <form
        onSubmit={formMethods.handleSubmit(onSubmit)}
        className="space-y-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="نام *"
            htmlFor="admin-first-name"
            error={errors.first_name?.message}
          >
            <Input
              id="admin-first-name"
              placeholder="نام"
              {...register("first_name")}
            />
          </FormField>
          <FormField
            label="نام خانوادگی *"
            htmlFor="admin-last-name"
            error={errors.last_name?.message}
          >
            <Input
              id="admin-last-name"
              placeholder="نام خانوادگی"
              {...register("last_name")}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="ایمیل *"
            htmlFor="admin-email"
            error={errors.email?.message}
          >
            <Input
              id="admin-email"
              type="email"
              placeholder="example@domain.com"
              {...register("email")}
            />
          </FormField>
          <FormField
            label="تلفن"
            htmlFor="admin-phone"
            error={errors.phone?.message}
          >
            <Input
              id="admin-phone"
              dir="ltr"
              inputMode="numeric"
              maxLength={FIELD_LIMITS.landline}
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              {...register("phone", {
                setValueAs: (value) =>
                  onlyDigits(String(value ?? ""), FIELD_LIMITS.landline),
              })}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="وضعیت *"
            htmlFor="admin-status"
            error={errors.status?.message}
          >
            <Select
              options={[
                { value: "active", label: "فعال" },
                { value: "suspended", label: "تعلیق شده" },
              ]}
              value={
                watch("status")
                  ? {
                      value: watch("status"),
                      label:
                        watch("status") === "active" ? "فعال" : "تعلیق شده",
                    }
                  : null
              }
              onChange={(opt) =>
                opt && setValue("status", opt.value as "active" | "suspended")
              }
              placeholder="انتخاب کنید..."
            />
          </FormField>
        </div>

        <FormField
          label="رمز عبور"
          htmlFor="admin-password"
          error={errors.password?.message}
          hint={
            <span className="text-xs text-zinc-500">
              در ویرایش خالی بگذارید تا تغییر نکند
            </span>
          }
        >
          <Input
            id="admin-password"
            type="password"
            placeholder="حداقل ۸ کاراکتر"
            {...register("password")}
          />
        </FormField>

        <FormField
          label="تایید رمز عبور"
          htmlFor="admin-password-confirm"
          error={errors.password_confirmation?.message}
        >
          <Input
            id="admin-password-confirm"
            type="password"
            placeholder="تکرار رمز عبور"
            {...register("password_confirmation")}
          />
        </FormField>

        <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <h3 className="text-sm font-semibold text-gray-900">نقش‌ها</h3>
          {roles.length === 0 ? (
            <p className="text-xs text-gray-400">نقشی تعریف نشده است.</p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {roles.map((role) => (
                <label
                  key={role.id}
                  className="flex cursor-pointer items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={selectedRoles.includes(role.name)}
                    onChange={() => toggleRole(role.name)}
                    className="h-4 w-4 rounded border-gray-300 text-main-600 focus:ring-main-500"
                  />
                  <span className="flex-1">{role.label}</span>
                  <span
                    className="font-mono text-[10px] text-gray-400"
                    dir="ltr"
                  >
                    {role.name}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <h3 className="text-sm font-semibold text-gray-900">دپارتمان‌ها</h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {departments.map((dept) => (
              <label
                key={dept.id}
                className="flex cursor-pointer items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={selectedDepartments.includes(dept.id)}
                  onChange={() => toggleDepartment(dept.id)}
                  className="h-4 w-4 rounded border-gray-300 text-main-600 focus:ring-main-500"
                />
                <span className="flex-1">{dept.name}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
