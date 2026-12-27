// features/design-projects/lib/part-status.ts
import type {
  DesignControlStatus,
  DesignPartKey,
  DesignPartStatus,
  DesignProjectItem,
} from "../types";

/** Badge tone for a server-derived part status (design-operation.md §4). */
export const PART_STATUS_TONE: Record<
  DesignPartStatus,
  "gray" | "green" | "amber" | "red" | "blue"
> = {
  not_applicable: "gray",
  not_started: "gray",
  design_approved: "green",
  awaiting_supplier: "amber",
  // sady: «تایید شده تامین» آبی نمایش داده می‌شود
  supplier_approved: "blue",
  supplier_rejected: "red",
};

/** Fallback label for a server-derived part status. */
export const PART_STATUS_LABELS: Record<DesignPartStatus, string> = {
  not_applicable: "بدون نیاز",
  not_started: "انجام نشده",
  design_approved: "تایید شده دیزاین",
  awaiting_supplier: "در انتظار تایید تامین",
  supplier_approved: "تایید شده تامین",
  supplier_rejected: "رد شده تامین",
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

/** Part key → workspace route segment under `/dashboard/design/{id}`. */
export const PART_ROUTES: Record<DesignPartKey, string> = {
  needs_file: "mandatory",
  custom_print: "custom-print",
  branding: "branding",
  final_brief: "brief",
};

/**
 * The backend `action.label` is emitted as `?????` for some statuses, so resolve
 * the button text from the stable action key instead.
 */
export const PART_ACTION_LABELS: Record<string, string> = {
  review: "بررسی",
  details: "مشاهده",
  view: "مشاهده",
  none: "—",
};

/**
 * Whether the design team still has to act on a row. Supply-first rows that are
 * waiting for the supplier to review the existing file are not a design action.
 * Only `not_started` / `supplier_rejected` rows need design work.
 */
export function designRowNeedsAction(item: DesignProjectItem): boolean {
  if (item.first_touch === "supply" && !item.design_review_needed) return false;
  return (
    item.part_status === "not_started" ||
    item.part_status === "supplier_rejected"
  );
}

/** A row the design team cannot act on (waiting for the supplier or already done). */
export function isDesignRowDisabled(item: DesignProjectItem): boolean {
  const waitingForSupply =
    item.first_touch === "supply" && !item.design_review_needed;
  const done =
    !item.design_review_needed &&
    (Boolean(item.approved_at) || item.supplier_design_approved === true);
  return waitingForSupply || done;
}

/** True when the row is assigned to a different admin (not the current user). */
export function isDesignRowAssignedToOther(item: DesignProjectItem): boolean {
  const hasAssignee =
    item.assigned_admin_id != null || item.assigned_admin != null;
  return hasAssignee && !item.is_assigned_to_me;
}

/** True when the current admin can take this row (unassigned + needs action). */
export function canTakeDesignRow(item: DesignProjectItem): boolean {
  return (
    item.can_take_task === true &&
    designRowNeedsAction(item) &&
    !item.is_assigned_to_me &&
    !isDesignRowAssignedToOther(item)
  );
}

/** Formats a box-dimensions string, dropping trailing zeros (`21.0000x16.0000x11.0000` → `21×16×11`). */
export function formatBoxDimensions(
  value: string | null | undefined
): string | undefined {
  if (!value) return undefined;
  const parts = value.split(/[x×*]/i).map((part) => part.trim());
  if (parts.length < 2) return value;
  return parts
    .map((part) => {
      const num = Number(part);
      return Number.isFinite(num) ? String(num) : part;
    })
    .join("×");
}
