"use client";

import { useParams } from "next/navigation";
import { BundleDetail } from "@/features/bundles/components/bundle-detail";

export default function BundleDetailPage() {
  const params = useParams<{ id: string }>();
  const bundleId = Number(params.id);
  if (Number.isNaN(bundleId)) return null;
  return <BundleDetail bundleId={bundleId} />;
}