"use client";

import { useParams } from "next/navigation";
import { InputRequestQualificationPage } from "@/features/input-requests/components/input-request-qualification-page";

export default function InputRequestQualificationRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return <InputRequestQualificationPage leadId={leadId} />;
}
