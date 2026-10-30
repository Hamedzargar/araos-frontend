"use client";

import { useParams } from "next/navigation";
import { MandatoryPartPage } from "@/features/design-projects/components/mandatory-part-page";

export default function DesignMandatoryPartPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <MandatoryPartPage id={id} />;
}
