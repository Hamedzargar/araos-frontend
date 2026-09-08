"use client";

import { useParams } from "next/navigation";
import { BundleFormPage } from "@/features/bundles/components/bundle-form-page";

export default function EditBundlePage() {
  const params = useParams<{ id: string }>();
  const bundleId = Number(params.id);
  if (Number.isNaN(bundleId)) return null;
  return <BundleFormPage bundleId={bundleId} />;
}