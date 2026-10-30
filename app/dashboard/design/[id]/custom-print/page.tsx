"use client";

import { useParams } from "next/navigation";
import { CustomPrintPartPage } from "@/features/design-projects/components/custom-print-part-page";

export default function DesignCustomPrintPartPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <CustomPrintPartPage id={id} />;
}
