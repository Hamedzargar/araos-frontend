"use client";

import { useParams } from "next/navigation";
import { BomCheckPage } from "@/features/design-projects/components/bom-check-page";

export default function DesignBomCheckPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <BomCheckPage id={id} />;
}
