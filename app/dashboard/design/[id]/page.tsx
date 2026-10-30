"use client";

import { useParams } from "next/navigation";
import { DesignProjectDetailPage } from "@/features/design-projects/components/design-project-detail-page";

export default function DesignProjectPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <DesignProjectDetailPage id={id} />;
}
