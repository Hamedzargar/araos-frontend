"use client";

import { useParams } from "next/navigation";
import { WarehouseFormPage } from "@/features/warehouses/components/warehouse-form-page";

export default function EditWarehousePage() {
  const params = useParams<{ id: string }>();
  const warehouseId = Number(params.id);
  if (Number.isNaN(warehouseId)) return null;
  return <WarehouseFormPage warehouseId={warehouseId} />;
}
