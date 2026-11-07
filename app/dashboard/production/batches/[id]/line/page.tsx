"use client";

import { useParams } from "next/navigation";
import { BatchLinePage } from "@/features/production-batches/components/batch-line-page";

export default function ProductionBatchLineRoute() {
  const params = useParams<{ id: string }>();
  const batchId = Number(params.id);
  if (Number.isNaN(batchId)) return null;
  return <BatchLinePage batchId={batchId} />;
}
