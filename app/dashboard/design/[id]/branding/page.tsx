"use client";

import { useParams } from "next/navigation";
import { BrandingPartPage } from "@/features/design-projects/components/branding-part-page";

export default function DesignBrandingPartPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <BrandingPartPage id={id} />;
}
