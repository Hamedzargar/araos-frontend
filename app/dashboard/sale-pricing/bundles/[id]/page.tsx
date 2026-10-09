"use client";

import { useParams } from "next/navigation";
import { BundleSalePricingPage } from "@/features/sale-pricing/components/bundle-sale-pricing-page";

export default function BundleSalePricingPageRoute() {
  const params = useParams<{ id: string }>();
  const bundleId = Number(params.id);
  if (Number.isNaN(bundleId)) return null;
  return <BundleSalePricingPage bundleId={bundleId} />;
}
