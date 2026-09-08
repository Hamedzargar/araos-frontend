"use client";

import { useParams } from "next/navigation";
import { ExtraFeeFormPage } from "@/features/extra-fees/components/extra-fee-form-page";

export default function EditExtraFeePage() {
  const params = useParams<{ id: string }>();
  const feeId = Number(params.id);
  if (Number.isNaN(feeId)) return null;
  return <ExtraFeeFormPage feeId={feeId} />;
}