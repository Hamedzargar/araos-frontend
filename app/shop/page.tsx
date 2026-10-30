"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { ShopPlp } from "@/features/pre-invoices/components/shop-plp";

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-main-500" />
        </div>
      }
    >
      <ShopPlp />
    </Suspense>
  );
}
