"use client";

import { useParams } from "next/navigation";
import { BundleView } from "@/features/pre-invoices/components/bundle-view";

export default function ShopBundlePage() {
  const params = useParams<{ bundleId: string }>();
  const bundleId = Number(params.bundleId);
  if (Number.isNaN(bundleId)) return null;
  return <BundleView bundleId={bundleId} />;
}
