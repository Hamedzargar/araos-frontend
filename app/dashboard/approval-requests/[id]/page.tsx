"use client";

import { useParams } from "next/navigation";
import { SupplierApprovalPage } from "@/features/suppliers/components/supplier-approval-page";

export default function SupplierApprovalRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <SupplierApprovalPage supplierId={id} />;
}
