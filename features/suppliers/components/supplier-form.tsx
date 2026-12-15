"use client";

import { Supplier } from "../types/supplier.types";
import { SupplierFormValues } from "../schemas/supplier.schema";
import { useSupplierFormState } from "../hooks/use-supplier-form-state";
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

  const handlePublish = () => onSubmit(formMethods.getValues());

  return (
    <SupplierFormBody
      formMethods={formMethods}
      mode={mode}
      isLoading={isLoading}
      locked={locked}
      onPublish={handlePublish}
    />
  );
}
