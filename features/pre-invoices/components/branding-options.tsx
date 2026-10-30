"use client";

// features/pre-invoices/components/branding-options.tsx
import { Toggle } from "@/components/ui/toggle";
import type { BundleBranding } from "@/features/bundles/types/bundle.types";

interface BrandingOptionsProps {
  brandings: BundleBranding[];
  brandingNeeded: Record<number, boolean>;
  onBrandingChange: (brandingId: number, needed: boolean) => void;
}

/** A needed/not-needed toggle for every branding row of the bundle. */
export function BrandingOptions({
  brandings,
  brandingNeeded,
  onBrandingChange,
}: BrandingOptionsProps) {
  if (brandings.length === 0) return null;

  return (
    <div className="space-y-3">
      {brandings.map((branding, index) => {
        const productName =
          branding.product?.name ?? `محصول #${branding.product_id}`;
        return (
          <Toggle
            key={branding.id ?? `${branding.product_id}-${index}`}
            checked={branding.id != null ? brandingNeeded[branding.id] ?? false : false}
            disabled={branding.id == null}
            onChange={(needed) =>
              branding.id != null && onBrandingChange(branding.id, needed)
            }
            label={`برندینگ ${productName}`}
          />
        );
      })}
    </div>
  );
}
