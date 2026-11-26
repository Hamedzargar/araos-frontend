"use client";

import { useParams } from "next/navigation";
import { SupplierAccountingDetailPage } from "@/features/supplier-accounting/components/supplier-accounting-detail-page";

export default function SupplierAccountingDetailRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <SupplierAccountingDetailPage supplierId={id} />;
}
