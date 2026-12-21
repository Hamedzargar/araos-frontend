"use client";

import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Toggle } from "@/components/ui/toggle";
import {
  getSupplyAccess,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { formatApiError, getApiFieldErrors } from "@/lib/api-error";
import {
  useSupplierProfileFormState,
} from "../hooks/use-supplier-form-state";
import { useSupplierProfileMutation } from "../hooks/use-suppliers";
import type { Supplier } from "../types/supplier.types";
import { AssignedAdminSelect } from "./assigned-admin-select";
import { SupplierDocumentsEditor } from "./steps/documents-step";

interface SupplierProfileEditModalProps {
  supplier: Supplier;
  open: boolean;
  onClose: () => void;
}

/** Edits the optional profile fields (email, registration, assigned admin, printed flag, docs, active). */
export function SupplierProfileEditModal({
  supplier,
  open,
  onClose,
}: SupplierProfileEditModalProps) {
  const { formMethods } = useSupplierProfileFormState(supplier);
  const updateProfile = useSupplierProfileMutation();
  const { data: permissions } = usePermissions();
  const access = getSupplyAccess(permissions);
  const canManage = access.isSuperAdmin || !access.hasAny || access.isManager;

  const { register, watch, setValue, handleSubmit, formState } = formMethods;

  const assignedAdminId = watch("assigned_admin_id");
  const isPrintedOnly = Boolean(watch("is_printed_only"));
  const documents = watch("documents") ?? [];

  const onSubmit = handleSubmit((values) => {
    if (access.hasAny && !values.assigned_admin_id) {
      toast.error("انتخاب کارشناس تأمین الزامی است");
      return;
    }
    updateProfile.mutate(
      { id: supplier.id, values },
      {
        onSuccess: () => {
          toast.success("پروفایل تأمین‌کننده بروزرسانی شد");
          onClose();
        },
        onError: (error) => {
          const fieldErrors = getApiFieldErrors(error);
          toast.error(fieldErrors.assigned_admin_id ?? formatApiError(error));
        },
      }
    );
  });

  return (
    <Modal open={open} onClose={onClose} title="ویرایش پروفایل تأمین‌کننده" size="lg">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="ایمیل" htmlFor="supplier-profile-email" error={formState.errors.email?.message}>
            <Input id="supplier-profile-email" dir="ltr" placeholder="name@example.com" {...register("email")} />
          </FormField>
          <FormField label="شماره ثبت" htmlFor="supplier-profile-registration" error={formState.errors.registration_number?.message}>
            <Input id="supplier-profile-registration" dir="ltr" placeholder="مثلاً: ۴۹۵۰" {...register("registration_number")} />
          </FormField>
        </div>

        <FormField label="کارشناس تأمین" htmlFor="supplier-profile-assigned-admin">
          <AssignedAdminSelect
            instanceId="supplier-profile-assigned-admin"
            value={assignedAdminId ?? null}
            onChange={(next) =>
              setValue("assigned_admin_id", next, { shouldDirty: true })
            }
            isPrintedOnly={isPrintedOnly}
            disabled={!canManage}
          />
        </FormField>

        <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-gray-900">فقط چاپی</p>
            <p className="text-xs text-gray-500">
              تأمین‌کننده فقط به محصولات چاپی اختصاص می‌یابد.
            </p>
          </div>
          <Toggle
            checked={isPrintedOnly}
            disabled={!canManage}
            onChange={(checked) => {
              setValue("is_printed_only", checked, { shouldDirty: true });
              setValue("assigned_admin_id", null, { shouldDirty: true });
            }}
          />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-gray-900">فعال</p>
            <p className="text-xs text-gray-500">
              تأمین‌کننده غیرفعال در فهرست استعلام‌ها نمایش داده نمی‌شود.
            </p>
          </div>
          <Toggle
            checked={watch("is_active")}
            onChange={(checked) =>
              setValue("is_active", checked, { shouldDirty: true })
            }
          />
        </div>

        <div className="space-y-3 rounded-lg border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-900">مدارک</h3>
          <SupplierDocumentsEditor
            value={documents}
            onChange={(next) =>
              setValue("documents", next, { shouldDirty: true })
            }
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={updateProfile.isPending}>
            {updateProfile.isPending ? "در حال ذخیره..." : "ذخیره پروفایل"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
