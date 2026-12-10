// features/users/components/department-section.tsx
"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { Toggle } from "@/components/ui/toggle";
import { ActionIcon } from "@/components/ui/action-icon";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sanitizeEmail } from "@/lib/utils";
import { departmentFormSchema, DepartmentFormValues } from "@/features/users/schemas/user.schema";
import { Department } from "@/features/users/types/user.types";
import {
  useDepartments,
  useDepartmentDetail,
  useDepartmentMutations,
} from "@/features/users/hooks/use-users";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message || "خطایی رخ داد. دوباره تلاش کنید."
  );
}

export function DepartmentSection() {
  const queryClient = useQueryClient();
  const { data: departmentsData, isLoading } = useDepartments();
  const { createDepartment, updateDepartment, deleteDepartment } = useDepartmentMutations();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const { data: detail, isLoading: detailLoading } = useDepartmentDetail(
    detailId ?? 0
  );

  const formMethods = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: { name: "", slug: "", description: "", is_active: true },
  });

  const { register, setValue, watch, reset, formState: { errors } } = formMethods;

  useEffect(() => {
    if (editing) {
      reset({
        name: editing.name,
        slug: editing.slug,
        description: editing.description ?? "",
        is_active: editing.is_active,
      });
    } else {
      reset({ name: "", slug: "", description: "", is_active: true });
    }
  }, [editing, reset]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (dept: Department) => {
    setEditing(dept);
    setModalOpen(true);
  };

  const handleSubmit = (values: DepartmentFormValues) => {
    if (editing) {
      updateDepartment.mutate(
        { id: editing.id, payload: values },
        {
          onSuccess: () => {
            toast.success("واحد با موفقیت بروزرسانی شد");
            setModalOpen(false);
            queryClient.invalidateQueries({ queryKey: ["departments"] });
          },
          onError: (error) => toast.error(getErrorMessage(error)),
        }
      );
    } else {
      createDepartment.mutate(values, {
        onSuccess: () => {
          toast.success("واحد با موفقیت ایجاد شد");
          setModalOpen(false);
          queryClient.invalidateQueries({ queryKey: ["departments"] });
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      });
    }
  };

  const handleDelete = (dept: Department) => {
    if (confirm(`آیا از حذف واحد «${dept.name}» اطمینان دارید؟`)) {
      deleteDepartment.mutate(dept.id, {
        onSuccess: () => {
          toast.success("واحد حذف شد");
          queryClient.invalidateQueries({ queryKey: ["departments"] });
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      });
    }
  };

  const departments = departmentsData?.data ?? [];

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-900">واحدها</h3>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          تعریف واحد
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200">
        {isLoading ? (
          <p className="py-12 text-center text-sm text-gray-500">در حال بارگذاری...</p>
        ) : departments.length === 0 ? (
          <p className="py-12 text-center text-sm text-gray-400">هیچ واحدی ثبت نشده است</p>
        ) : (
          <table className="w-full text-right text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-gray-700">
              <tr>
                <th className="px-6 py-3 font-semibold">نام</th>
                <th className="px-6 py-3 font-semibold">اسلاگ</th>
                <th className="px-6 py-3 font-semibold">توضیحات</th>
                <th className="px-6 py-3 font-semibold">وضعیت</th>
                <th className="px-6 py-3 font-semibold">ادمین‌ها</th>
                <th className="px-6 py-3 font-semibold">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {departments.map((dept) => (
                <tr key={dept.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{dept.name}</td>
                  <td className="px-6 py-4">
                    <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs">{dept.slug}</code>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{dept.description || "—"}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                        dept.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {dept.is_active ? "فعال" : "غیرفعال"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{dept.admins_count ?? 0}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <ActionIcon
                        icon={Eye}
                        label="مشاهده"
                        tone="gray"
                        onClick={() => setDetailId(dept.id)}
                      />
                      <ActionIcon
                        icon={Pencil}
                        label="ویرایش"
                        tone="blue"
                        onClick={() => openEdit(dept)}
                      />
                      <ActionIcon
                        icon={Trash2}
                        label="حذف"
                        tone="red"
                        onClick={() => handleDelete(dept)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "ویرایش واحد" : "تعریف واحد جدید"}
        size="md"
      >
        <form onSubmit={formMethods.handleSubmit(handleSubmit)} className="space-y-5">
          <FormField label="نام *" htmlFor="dept-name" error={errors.name?.message}>
            <Input id="dept-name" placeholder="مثلاً: پشتیبانی" {...register("name")} />
          </FormField>
          <FormField label="اسلاگ *" htmlFor="dept-slug" error={errors.slug?.message}>
            <Input id="dept-slug" dir="ltr" placeholder="support" {...register("slug")} />
          </FormField>
          <FormField label="توضیحات" htmlFor="dept-description" error={errors.description?.message}>
            <Input
              id="dept-description"
              placeholder="توضیح واحد (اختیاری)"
              {...register("description")}
            />
          </FormField>
          <div className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-800">وضعیت</p>
              <p className="mt-0.5 text-xs text-gray-500">فعال یا غیرفعال بودن واحد</p>
            </div>
            <Toggle
              checked={watch("is_active")}
              onChange={(v) => setValue("is_active", v, { shouldDirty: true })}
              label={watch("is_active") ? "فعال" : "غیرفعال"}
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              انصراف
            </Button>
            <Button
              type="submit"
              disabled={createDepartment.isPending || updateDepartment.isPending}
            >
              {createDepartment.isPending || updateDepartment.isPending ? "در حال ذخیره..." : "ذخیره"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={detailId != null}
        onClose={() => setDetailId(null)}
        title={detail ? `واحد ${detail.name}` : "جزییات واحد"}
        size="lg"
      >
        {detailLoading ? (
          <p className="py-8 text-center text-sm text-gray-400">
            در حال بارگذاری...
          </p>
        ) : detail ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 text-sm">
              <span className="text-gray-600">تعداد ادمین‌ها</span>
              <span className="font-bold text-gray-900">
                {detail.admins_count ?? 0}
              </span>
            </div>
            {detail.roles.length === 0 ? (
              <p className="text-sm text-gray-400">
                نقشی به این واحد تخصیص داده نشده است.
              </p>
            ) : (
              detail.roles.map((role) => (
                <div
                  key={role.role}
                  className="rounded-lg border border-gray-200 p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span
                      className="font-mono text-xs text-gray-700"
                      dir="ltr"
                    >
                      {role.role}
                    </span>
                    <span className="text-xs text-gray-500">
                      {role.users.length} کاربر
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {role.users.map((user) => (
                      <div
                        key={user.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="text-gray-800">{user.full_name}</span>
                        <span className="text-gray-500" dir="ltr">
                          {sanitizeEmail(user.email)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}