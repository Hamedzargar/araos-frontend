"use client";

import { useParams } from "next/navigation";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { BundleSalePricingPage } from "@/features/sale-pricing/components/bundle-sale-pricing-page";

export default function BundleSalePricingPageRoute() {
  const params = useParams<{ id: string }>();
  const bundleId = Number(params.id);
  if (Number.isNaN(bundleId)) return null;
  return (
    <PermissionGuard
      permission={["sale-pricing.view", "sale-pricing.manage"]}
    >
      <BundleSalePricingPage bundleId={bundleId} />
    </PermissionGuard>
  );
}
