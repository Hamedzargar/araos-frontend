"use client";

import { Badge } from "@/components/ui/badge";
import { InquirySupplier, isSupplierDeclined } from "../types";

/**
 * Unified supplier state badge. The backend merges `inquiries_enabled` and
 * `can_supply` into one concept, so a declined supplier (either flag false)
 * reads as "امکان تامین ندارد" regardless of which flag carries the decline.
 */
export function SupplierStatusBadge({ supplier }: { supplier: InquirySupplier }) {
  if (supplier.inquiries_enabled == null && supplier.pricing == null) return null;

  const declined = isSupplierDeclined(supplier);
  return (
    <Badge tone={declined ? "gray" : "green"}>
      {declined ? "امکان تامین ندارد" : "استعلام فعال"}
    </Badge>
  );
}
