// features/users/components/user-form-modal.tsx
"use client";

import { useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import ReactSelect from "react-select";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select, SelectOption } from "@/components/ui/select";
import { selectClassNames, getSelectMenuPortalTarget } from "@/components/ui/react-select-styles";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { adminFormSchema, AdminFormValues, DEPARTMENT_ROLE_OPTIONS } from "@/features/users/schemas/user.schema";
import { usePermissions } from "@/features/users/hooks/use-users";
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
  const { data: permissionsData } = usePermissions();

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
      departments: [],
      direct_permissions: [],
    },
  });

  const { control, register, setValue, watch, setError, formState: { errors } } = formMethods;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "departments",
  });

  useEffect(() => {
    if (editingUser) {
      formMethods.reset({
        first_name: editingUser.first_name,
        last_name: editingUser.last_name,
        email: editingUser.email,
        phone: editingUser.phone ?? "",
        status: editingUser.status,
        password: "",
        password_confirmation: "",
        departments: editingUser.department_roles?.map((dr) => ({
          department_id: dr.department_id,
          role: dr.role,
          is_primary: false,
        })) || [],
        direct_permissions: editingUser.direct_permissions ?? [],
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
        departments: [],
        direct_permissions: [],
      });
    }
  }, [editingUser, formMethods]);

  const departmentOptions = departments.map((d) => ({ value: d.id, label: d.name }));
  const roleOptions = DEPARTMENT_ROLE_OPTIONS.map((r) => ({ value: r.value, label: r.label }));

  const permissionOptions = (permissionsData?.data ?? []).map((p) => ({
    value: p.name,
    label: p.name,
  }));

  const validateDepts = () => {
    const depts = formMethods.getValues("departments") ?? [];
    let hasError = false;
    depts.forEach((dr, index) => {
      if (!dr.department_id) {
        setError(`departments.${index}.department_id`, { type: "required", message: "واحد الزامی است" });
        hasError = true;
      }
      if (!dr.role) {
        setError(`departments.${index}.role`, { type: "required", message: "نقش الزامی است" });
        hasError = true;
      }
    });
    return !hasError;
  };

  const handleSubmit = (values: AdminFormValues) => {
    if (!validateDepts()) return;
    onSubmit(values);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingUser ? "ویرایش ادمین" : "تعریف ادمین جدید"}
      size="lg"
    >
      <form onSubmit={formMethods.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="نام *" htmlFor="admin-first-name" error={errors.first_name?.message}>
            <Input id="admin-first-name" placeholder="نام" {...register("first_name")} />
          </FormField>
          <FormField label="نام خانوادگی *" htmlFor="admin-last-name" error={errors.last_name?.message}>
            <Input id="admin-last-name" placeholder="نام خانوادگی" {...register("last_name")} />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="ایمیل *" htmlFor="admin-email" error={errors.email?.message}>
            <Input id="admin-email" type="email" placeholder="example@domain.com" {...register("email")} />
          </FormField>
          <FormField label="تلفن" htmlFor="admin-phone" error={errors.phone?.message}>
            <Input id="admin-phone" placeholder="۰۹۱۲۳۴۵۶۷۸۹" {...register("phone")} />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="وضعیت *" htmlFor="admin-status" error={errors.status?.message}>
            <Select
              options={[
                { value: "active", label: "فعال" },
                { value: "suspended", label: "تعلیق شده" },
              ]}
              value={
                watch("status")
                  ? {
                      value: watch("status"),
                      label: watch("status") === "active" ? "فعال" : "تعلیق شده",
                    }
                  : null
              }
              onChange={(opt) => opt && setValue("status", opt.value as "active" | "suspended")}
              placeholder="انتخاب کنید..."
            />
          </FormField>
        </div>

        <FormField
          label="رمز عبور"
          htmlFor="admin-password"
          error={errors.password?.message}
          hint={<span className="text-xs text-zinc-500">در ویرایش خالی بگذارید تا تغییر نکند</span>}
        >
          <Input id="admin-password" type="password" placeholder="حداقل ۸ کاراکتر" {...register("password")} />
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

        {/* Departments Section */}
        <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">تخصیص واحدها و نقش‌ها</h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => append({ department_id: 0, role: "specialist", is_primary: false })}
            >
              <Plus className="h-3.5 w-3.5" />
              افزودن واحد
            </Button>
          </div>

          {fields.length === 0 && (
            <p className="py-4 text-center text-xs text-gray-400">هیچ واحدی تخصیص داده نشده است</p>
          )}

          <div className="space-y-3">
            {fields.map((field, index) => (
              <div
              key={field.id}
              className="grid grid-cols-1 gap-3 rounded-md border border-gray-100 bg-white p-3 sm:grid-cols-12"
            >
              <div className="sm:col-span-5">
                <label className="mb-1 block text-xs text-gray-600">واحد *</label>
                <Controller
                  control={control}
                  name={`departments.${index}.department_id`}
                  render={({ field: { onChange, value } }) => (
                    <Select
                      options={departmentOptions}
                      value={departmentOptions.find((o) => o.value === value) ?? null}
                      onChange={(opt) => onChange(opt ? opt.value : 0)}
                      placeholder="انتخاب واحد..."
                    />
                  )}
                />
                {errors.departments?.[index]?.department_id && (
                  <p className="mt-1 text-xs text-red-500">{errors.departments[index].department_id.message}</p>
                )}
              </div>
              <div className="sm:col-span-4">
                <label className="mb-1 block text-xs text-gray-600">نقش *</label>
                <Controller
                  control={control}
                  name={`departments.${index}.role`}
                  render={({ field: { onChange, value } }) => (
                    <Select
                      options={roleOptions}
                      value={roleOptions.find((o) => o.value === value) ?? null}
                      onChange={(opt) => onChange(opt ? opt.value : "specialist")}
                      placeholder="انتخاب نقش..."
                    />
                  )}
                />
                {errors.departments?.[index]?.role && (
                  <p className="mt-1 text-xs text-red-500">{errors.departments[index].role.message}</p>
                )}
              </div>
              <div className="flex items-end sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={watch(`departments.${index}.is_primary`)}
                    onChange={() => {
                      const current = formMethods.getValues("departments") ?? [];
                      const updated = current.map((dr, i) => ({ ...dr, is_primary: i === index }));
                      setValue("departments", updated, { shouldDirty: true, shouldValidate: true });
                    }}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  اصلی
                </label>
              </div>
              <div className="flex items-end justify-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="text-red-500 hover:text-red-700"
                  aria-label="حذف واحد"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            ))}
          </div>
        </div>

        {/* Direct Permissions Overrides */}
        <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">مجوزهای مستقیم</h3>
            <p className="mt-0.5 text-xs text-gray-500">
              مجوزهای فردی خارج از نقش واحد (فقط برای ادمین‌های دارای سطح دسترسی ویژه)
            </p>
          </div>
          <Controller
            control={control}
            name="direct_permissions"
            render={({ field: { onChange, value } }) => {
              const selected = (value ?? []).map(
                (name) => permissionOptions.find((o) => o.value === name) ?? { value: name, label: name }
              );
              return (
                <ReactSelect<SelectOption, true>
                  isMulti
                  instanceId="admin-direct-permissions"
                  options={permissionOptions}
                  value={selected}
                  onChange={(opts) =>
                    onChange((opts ?? []).map((o) => String(o.value)))
                  }
                  placeholder="انتخاب مجوزها..."
                  noOptionsMessage={() => "مجوزی یافت نشد"}
                  isLoading={!permissionsData}
                  classNames={selectClassNames}
                  menuPortalTarget={getSelectMenuPortalTarget()}
                />
              );
            }}
          />
          {errors.direct_permissions && (
            <p className="mt-1 text-xs text-red-500">{errors.direct_permissions.message}</p>
          )}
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