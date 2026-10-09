"use client";

import { useParams } from "next/navigation";
import { OperationBundlePage } from "@/features/operation-bundles/components/operation-bundle-page";

export default function OperationBundlePageRoute() {
  const params = useParams<{ id: string }>();
  const bundleId = Number(params.id);
  if (Number.isNaN(bundleId)) return null;
  return <OperationBundlePage bundleId={bundleId} />;
}
