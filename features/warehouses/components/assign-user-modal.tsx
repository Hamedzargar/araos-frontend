"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { AsyncSelect } from "@/components/ui/select";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { searchAdmins } from "@/features/users/hooks/use-users";
import { adminPickerLabel } from "@/features/users/lib/admin-label";
import { useWarehouseUserMutations } from "../hooks/use-warehouses";

interface AssignUserModalProps {
  open: boolean;
  onClose: () => void;
  warehouseId: number;
}

type AdminOption = { value: number; label: string };

export function AssignUserModal({
  open,
  onClose,
  warehouseId,
}: AssignUserModalProps) {
  const { assign } = useWarehouseUserMutations(warehouseId);
  const [admin, setAdmin] = useState<AdminOption | null>(null);

  const handleClose = () => {
    setAdmin(null);
    onClose();
  };

  const handleSubmit = () => {
    if (!admin) return;
    assign.mutate(admin.value, {
      onSuccess: () => {
        toast.success("کاربر به انبار اضافه شد");
        handleClose();
      },
      onError: (error) => {
        const fieldErrors = getApiFieldErrors(error);
        toast.error(fieldErrors.admin_id ?? getApiErrorMessage(error));
      },
    });
  };

  return (
    <Modal open={open} onClose={handleClose} title="افزودن کاربر به انبار">
      <div className="space-y-4">
        <FormField label="کاربر *">
          <AsyncSelect
            instanceId="warehouse-user-admin"
            value={admin}
            onChange={setAdmin}
            placeholder="جست‌وجوی کاربر..."
            defaultOptions
            loadOptions={async (input) =>
              (await searchAdmins(input, { sameDepartment: true })).map(
                (item) => ({
                  value: item.id,
                  label: adminPickerLabel(item),
                })
              )
            }
          />
        </FormField>

        <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
          <Button type="button" variant="ghost" onClick={handleClose}>
            انصراف
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleSubmit}
            disabled={!admin || assign.isPending}
          >
            {assign.isPending ? "در حال افزودن..." : "افزودن"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
