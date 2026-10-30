"use client";

import { useParams } from "next/navigation";
import { FinalBriefPartPage } from "@/features/design-projects/components/final-brief-part-page";

export default function DesignFinalBriefPartPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <FinalBriefPartPage id={id} />;
}
