// features/design-projects/lib/part-status.ts
import type { DesignControlStatus, DesignPartStatus } from "../types";

/** Badge tone for a server-derived part status (design-operation.md §4). */
export const PART_STATUS_TONE: Record<
  DesignPartStatus,
  "gray" | "green" | "amber" | "red"
> = {
  not_applicable: "gray",
  not_started: "gray",
  design_approved: "green",
  awaiting_supplier: "amber",
  supplier_approved: "green",
  supplier_rejected: "red",
};

/** Badge tone for a component row's design-control status. */
export const DESIGN_CONTROL_TONE: Record<
  DesignControlStatus,
  "gray" | "amber" | "blue"
> = {
  unchanged: "gray",
  substituted: "amber",
  new_file_needed: "blue",
};
