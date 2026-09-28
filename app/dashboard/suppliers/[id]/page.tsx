"use client";

import { useParams } from "next/navigation";
import { SupplierProfilePage } from "@/features/suppliers/components/supplier-profile-page";

export default function SupplierProfileRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <SupplierProfilePage supplierId={id} />;
}
