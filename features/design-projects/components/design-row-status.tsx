"use client";

// features/design-projects/components/design-row-status.tsx
import { Badge } from "@/components/ui/badge";
import { PART_STATUS_LABELS, PART_STATUS_TONE } from "../lib/part-status";
import type { DesignProjectItem } from "../types";

/** Display label for a component role flag (`kinds[]`). */
export const DESIGN_KIND_LABELS: Record<string, string> = {
  bom: "BOM",
  branding: "برندینگ",
  custom_print: "چاپ اختصاصی",
  cloud: "فایل",
};

/**
 * Row-level status badge. The status is server-derived per row
 * (`part_status` / `part_status_label`, design-operation.md §5) — never
 * re-derived on the client.
 */
export function SupplierFileStatus({ item }: { item: DesignProjectItem }) {
  const status = item.part_status ?? "not_started";
  return (
    <Badge tone={PART_STATUS_TONE[status]}>
      {item.part_status_label ?? PART_STATUS_LABELS[status]}
    </Badge>
  );
}
