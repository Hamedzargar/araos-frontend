"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { BundleConfigurator } from "@/features/pre-invoices/components/bundle-configurator";

export default function ShopBundleConfigurePage() {
  const params = useParams<{ bundleId: string }>();
  const bundleId = Number(params.bundleId);
  if (Number.isNaN(bundleId)) return null;
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-main-500" />
        </div>
      }
    >
      <BundleConfigurator bundleId={bundleId} />
    </Suspense>
  );
}
