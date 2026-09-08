"use client";

import { useParams } from "next/navigation";
import { OperationFormPage } from "@/features/operations/components/operation-form-page";

export default function EditOperationPage() {
  const params = useParams<{ id: string }>();
  const operationId = Number(params.id);
  if (Number.isNaN(operationId)) return null;
  return <OperationFormPage operationId={operationId} />;
}