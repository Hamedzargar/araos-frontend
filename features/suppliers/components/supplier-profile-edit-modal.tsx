"use client";

import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { useAdmins } from "@/features/users/hooks/use-users";
import { adminPickerLabel } from "@/features/users/lib/admin-label";
import { formatApiError, getApiFieldErrors } from "@/lib/api-error";
import {
  useSupplierProfileFormState,
} from "../hooks/use-supplier-form-state";
import { useSupplierProfileMutation } from "../hooks/use-suppliers";
import type { Supplier } from "../types/supplier.types";
import { SupplierDocumentsEditor } from "./steps/documents-step";

interface SupplierProfileEditModalProps {
  supplier: Supplier;
  open: boolean;
  onClose: () => void;
}

/** Edits the optional profile fields (email, registration, marketer, docs, active). */
export function SupplierProfileEditModal({
  supplier,
  open,
  onClose,
}: SupplierProfileEditModalProps) {
  const { formMethods } = useSupplierProfileFormState(supplier);
  const updateProfile = useSupplierProfileMutation();
  const { data: adminsData } = useAdmins({
    per_page: 1000,
    same_department: 1,
  });
  const marketers = adminsData?.data ?? [];

  const { register, watch, setValue, handleSubmit, formState } = formMethods;

  const marketerOptions = marketers.map((admin) => ({
    value: admin.id,
    label: adminPickerLabel(admin),
  }));
  const marketerId = watch("supplier_marketer_id");
  const documents = watch("documents") ?? [];

  const onSubmit = handleSubmit((values) => {
    updateProfile.mutate(
      { id: supplier.id, values },
      {
        onSuccess: () => {
          toast.success("پروفایل تأمین‌کننده بروزرسانی شد");
          onClose();
        },
        onError: (error) => {
          const fieldErrors = getApiFieldErrors(error);
          toast.error(
            fieldErrors.supplier_marketer_id ?? formatApiError(error)
          );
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

        <FormField label="بازاریاب تامین‌کننده" htmlFor="supplier-profile-marketer">
          <Select
            instanceId="supplier-profile-marketer"
            options={marketerOptions}
            value={marketerOptions.find((o) => o.value === marketerId) ?? null}
            onChange={(opt) =>
              setValue("supplier_marketer_id", opt ? Number(opt.value) : null, {
                shouldDirty: true,
              })
            }
            placeholder="انتخاب کنید..."
            isClearable
          />
        </FormField>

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
