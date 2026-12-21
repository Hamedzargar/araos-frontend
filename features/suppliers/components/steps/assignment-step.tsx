"use client";

import { useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { Toggle } from "@/components/ui/toggle";
import { SupplierFormValues } from "../../schemas/supplier.schema";
import { AssignedAdminSelect } from "../assigned-admin-select";

interface AssignmentStepProps {
  formMethods: UseFormReturn<SupplierFormValues>;
  canEditAssignment: boolean;
  canEditPrinted: boolean;
  /** Printed-only roles can only create printed suppliers. */
  forcePrintedOnly?: boolean;
}

/** Supply assignment fields (assigned admin + printed-only flag). */
export function AssignmentStep({
  formMethods,
  canEditAssignment,
  canEditPrinted,
  forcePrintedOnly = false,
}: AssignmentStepProps) {
  const { watch, setValue } = formMethods;
  const isPrintedOnly = forcePrintedOnly || Boolean(watch("is_printed_only"));
  const assignedAdminId = watch("assigned_admin_id");

  useEffect(() => {
    if (forcePrintedOnly) {
      setValue("is_printed_only", true, { shouldDirty: false });
    }
  }, [forcePrintedOnly, setValue]);

  const handlePrintedChange = (checked: boolean) => {
    setValue("is_printed_only", checked, { shouldDirty: true });
    setValue("assigned_admin_id", null, { shouldDirty: true });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
        <div>
          <p className="text-sm font-medium text-gray-900">فقط چاپی</p>
          <p className="text-xs text-gray-500">
            تأمین‌کننده فقط به محصولات چاپی اختصاص می‌یابد.
          </p>
        </div>
        <Toggle
          checked={isPrintedOnly}
          disabled={!canEditPrinted || forcePrintedOnly}
          onChange={handlePrintedChange}
        />
      </div>

      <FormField label="کارشناس تأمین">
        <AssignedAdminSelect
          instanceId="supplier-assigned-admin"
          value={assignedAdminId ?? null}
          onChange={(next) =>
            setValue("assigned_admin_id", next, { shouldDirty: true })
          }
          isPrintedOnly={isPrintedOnly}
          disabled={!canEditAssignment}
        />
      </FormField>
    </div>
  );
}
