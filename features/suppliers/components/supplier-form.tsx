"use client";

import { useState } from "react";
import { Supplier } from "../types/supplier.types";
import { SupplierFormValues } from "../schemas/supplier.schema";
import { useSupplierFormState } from "../hooks/use-supplier-form-state";
import { SupplierWizard } from "./supplier-wizard";
import { Admin } from "@/features/users/types/user.types";

interface SupplierFormProps {
  initialData?: Supplier | null;
  marketers: Admin[];
  onSubmit: (values: SupplierFormValues) => void;
  isLoading?: boolean;
  /** Read-only lock (e.g. pending_approval): disables inputs and the save button. */
  locked?: boolean;
}

export function SupplierForm({
  initialData,
  marketers,
  onSubmit,
  isLoading,
  locked = false,
}: SupplierFormProps) {
  const [uploadedMedia, setUploadedMedia] = useState<
    Record<number, { url: string; file_name?: string }>
  >({});

  // Mounted only after the detail has loaded, so defaultValues are the real
  // supplier record (same pattern as the product wizard).
  const { formMethods } = useSupplierFormState(initialData ?? null);

  const handlePublish = () => onSubmit(formMethods.getValues());

  return (
    <SupplierWizard
      formMethods={formMethods}
      marketers={marketers}
      uploadedMedia={uploadedMedia}
      setUploadedMedia={setUploadedMedia}
      isLoading={isLoading}
      locked={locked}
      onPublish={handlePublish}
    />
  );
}