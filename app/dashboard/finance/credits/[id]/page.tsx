"use client";

import { useParams } from "next/navigation";
import { FinanceCreditDetailPage } from "@/features/credits/components/finance-credit-detail-page";

export default function FinanceCreditDetailRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <FinanceCreditDetailPage creditId={id} />;
}
