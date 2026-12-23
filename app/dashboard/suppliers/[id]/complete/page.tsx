"use client";

import { useParams } from "next/navigation";
import { SupplierFormPage } from "@/features/suppliers/components/supplier-form-page";

export default function CompleteSupplierPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <SupplierFormPage editId={id} mode="complete" />;
}
