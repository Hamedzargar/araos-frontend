"use client";

import { useParams } from "next/navigation";
import { SupplierFormPage } from "@/features/reference-data/components/reference-features";

export default function EditSupplierPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <SupplierFormPage editId={id} />;
}