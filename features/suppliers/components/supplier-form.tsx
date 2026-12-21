"use client";

import { Supplier } from "../types/supplier.types";
import { SupplierFormValues } from "../schemas/supplier.schema";
import { useSupplierFormState } from "../hooks/use-supplier-form-state";
import {
  getSupplyAccess,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { SupplierFormBody } from "./supplier-wizard";

interface SupplierFormProps {
  initialData?: Supplier | null;
  mode: "create" | "edit" | "complete";
  onSubmit: (values: SupplierFormValues) => void;
  isLoading?: boolean;
  /** Read-only lock (e.g. pending_approval): disables inputs and the save button. */
  locked?: boolean;
}

export function SupplierForm({
  initialData,
  mode,
  onSubmit,
  isLoading,
  locked = false,
}: SupplierFormProps) {
  // Mounted only after the detail has loaded, so defaultValues are the real
  // supplier record (same pattern as the product form).
  const { formMethods } = useSupplierFormState(initialData ?? null);
  const { data: permissions } = usePermissions();
  const access = getSupplyAccess(permissions);
  const isCreate = mode === "create";
  const canManage = access.isSuperAdmin || !access.hasAny || access.isManager;

  const handlePublish = () => onSubmit(formMethods.getValues());

  return (
    <SupplierFormBody
      formMethods={formMethods}
      mode={mode}
      isLoading={isLoading}
      locked={locked}
      canEditAssignment={isCreate || canManage}
      canEditPrinted={isCreate ? !access.isPrintedOnly : canManage}
      forcePrintedOnly={isCreate && access.isPrintedOnly}
      onPublish={handlePublish}
    />
  );
}
