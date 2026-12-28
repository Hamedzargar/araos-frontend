// features/design-projects/types/index.ts
import type { EnumOption } from "@/lib/enums";
import type {
  DataTableQueryParams,
  PaginatedResponse,
  PaginationMeta,
} from "@/features/data-table/types";

export type DesignProjectStatus = "pending" | "in_progress" | "completed";

export const DESIGN_PROJECT_STATUSES: readonly EnumOption<DesignProjectStatus>[] =
  [
    { value: "pending", label: "در انتظار" },
    { value: "in_progress", label: "در حال انجام" },
    { value: "completed", label: "انجام شده" },
  ];

/** Row action derived server-side from the project status. */
export type DesignProjectActionKey = "review" | "details" | "view";

export interface DesignProjectAction {
  key: DesignProjectActionKey;
  label: string;
}

export interface DesignProjectProgress {
  approved: number;
  total: number;
  /** Items still needing a design action (list rows; includes the brief). */
  remaining?: number;
}

/** Light dashboard row (see design-operation.md §4). */
export interface DesignProjectRow {
  id: number;
  invoice_item_id: number;
  status: DesignProjectStatus;
  status_label: string;
  /** Bundle name. */
  product_name: string;
  /** Bundle type (`odm` / `oem`). */
  product_type: string;
  customer_name: string;
  order_quantity: number;
  /** Jalali date (`1405/05/17`). */
  delivery_date: string;
  progress: DesignProjectProgress;
  action: DesignProjectAction;
  approved_at?: string | null;
}

export interface DesignProjectMetrics {
  total_incoming_projects: number;
  projects_in_design: number;
  projects_due_soon: number;
  projects_completed_this_week: number;
}

export interface DesignProjectQueryParams extends DataTableQueryParams {
  status?: DesignProjectStatus;
}

export interface DesignProjectListResponse
  extends PaginatedResponse<DesignProjectRow> {
  meta?: PaginationMeta & { metrics?: DesignProjectMetrics };
}

/** Server-derived part status (design-operation.md §4). Do not re-derive client-side. */
export type DesignPartStatus =
  | "not_applicable"
  | "supplier_rejected"
  | "supplier_approved"
  | "awaiting_supplier"
  | "design_approved"
  | "not_started";

/** Server-derived part action (design-operation.md §4). */
export interface DesignPartAction {
  key: string;
  label: string;
}

/** The 4 checklist parts (design-operation.md §4). */
export type DesignPartKey =
  | "needs_file"
  | "custom_print"
  | "branding"
  | "final_brief";

/** Row-part keys (a component row never belongs to `final_brief`). */
export type DesignRowPartKey = Exclude<DesignPartKey, "final_brief">;

export type DesignFirstTouch = "design" | "supply";

/** One rolled-up checklist row on the detail page (design-operation.md §4). */
export interface DesignProjectPart {
  key: DesignPartKey | string;
  label: string;
  description?: string;
  progress: DesignProjectProgress;
  /** Server-derived; optional only so a lagging backend cannot crash the page. */
  status?: DesignPartStatus;
  /** False when the part has no matching rows (backend `not_applicable`). */
  applicable?: boolean;
  /** Which team acts first for this part. */
  first_touch?: DesignFirstTouch;
  status_label?: string;
  /** Terminal-only: the checklist header sums `parts.filter(p => p.done)`. */
  done?: boolean;
  action?: DesignPartAction;
}

export type DesignItemKind = "bom" | "branding" | "custom_print" | "cloud";
export type DesignControlStatus =
  | "unchanged"
  | "substituted"
  | "new_file_needed";

export interface DesignComponentFile {
  id: number;
  url: string;
  file_name?: string | null;
  /** Snapshot-only: frozen file title (design-operation.md §3). */
  title?: string | null;
  /** Snapshot-only: re-upload the file when the component is replaced. */
  reupload_on_replacement?: boolean;
  /** Which frozen product file this design file replaces (null when unmapped). */
  snapshot_file_id?: number | null;
}

export interface DesignComponentSnapshots {
  /** Product files (mandatory part). `title` is read-only. */
  files?: DesignComponentFile[];
  /** Frozen box specs (custom_print part). */
  custom_print?: {
    box_dimensions?: string | null;
    box_material?: string | null;
    item_type?: string | null;
  } | null;
  /** Frozen branding specs (branding part). */
  branding?: {
    mockup_url?: string | null;
    width?: number | null;
    height?: number | null;
    description?: string | null;
  } | null;
}

/**
 * An `invoice_item_components` row (design-operation.md §2/§5) — shared with the
 * supply order line. A product with several roles is one row with several flags.
 */
export interface DesignProjectItem {
  id: number;
  product_id: number;
  /** Original BOM product (from `bundle_bom_item.product`). */
  bom_product?: { id: number; name: string } | null;
  product?: { id: number; name: string } | null;
  unit_of_measure?: { id: number; name: string; symbol?: string } | null;
  /** From the BOM node (`normal` | `mandatory`). */
  check_mode?: "normal" | "mandatory";
  /** Which team acts first for this row/part. */
  first_touch?: DesignFirstTouch;
  quantity?: number;
  ordered_quantity?: number;
  delivered_quantity?: number;
  is_bom: boolean;
  is_branding: boolean;
  is_custom_print: boolean;
  is_cloud: boolean;
  /** Role flags as an array (`bom` / `branding` / `custom_print` / `cloud`). */
  kinds: DesignItemKind[];
  /**
   * Server-derived row-part membership (design-operation.md §5). `null` = plain
   * BOM row with no design action. Mutually exclusive, precedence
   * branding → custom_print → needs_file.
   */
  part_key?: DesignRowPartKey | null;
  /** Server-derived row-level status (same enum as `parts[].status`). */
  part_status?: DesignPartStatus;
  part_status_label?: string | null;
  /** Server-derived row action (same shape/mapping as `parts[].action`). */
  part_action?: DesignPartAction | null;
  /** True when the row belongs to a part and is not yet supplier-approved. */
  can_act?: boolean;
  /** Assignment fields (design-operation.md §4). */
  assigned_admin_id?: number | null;
  assigned_admin?: { id: number; full_name: string } | null;
  is_assigned_to_me?: boolean;
  can_take_task?: boolean;
  can_change_admin?: boolean;
  can_edit?: boolean;
  design_sync_needed: boolean;
  design_review_needed: boolean;
  /** Supplier step 1 (design files); null until the supplier acts. */
  supplier_design_approved?: boolean | null;
  /** Supplier step 2 (the supply line); null until the supplier acts. */
  supplier_approved?: boolean | null;
  design_control_status: DesignControlStatus;
  design_control_status_label?: string | null;
  substituted_product_id?: number | null;
  /** `{id, name}` when a substitution happened, else null. */
  substituted_product?: { id: number; name: string } | null;
  branding_type?: string | null;
  width?: number | null;
  height?: number | null;
  box_dimensions?: string | null;
  box_material?: string | null;
  /** Raw `ProductType` value — use `item_type_label` for display. */
  item_type?: string | null;
  item_type_label?: string | null;
  has_substituted_goods?: boolean;
  substitution_reason?: string | null;
  snapshots?: DesignComponentSnapshots | null;
  notes?: string | null;
  approved?: boolean;
  approved_at?: string | null;
  rejection_reason_id?: number | null;
  /** Snapshot title saved when the row was rejected. */
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  rejection_context?: string | null;
  /** Design media attached to the row. */
  files?: DesignComponentFile[];
}

/** Frozen bundle-brief fields captured at `finance_approved` (design-operation.md §3). */
export interface DesignFinalBriefSnapshots {
  brief_description?: string | null;
  brief_gallery?: Array<{ id: number; url: string }>;
}

export interface DesignFinalBrief {
  id: number;
  design_project_id: number;
  snapshots?: DesignFinalBriefSnapshots | null;
  notes?: string | null;
  approved?: boolean;
  approved_at?: string | null;
  /** Assignment fields (design-operation.md §4). */
  assigned_admin_id?: number | null;
  assigned_admin?: { id: number; full_name: string } | null;
  is_assigned_to_me?: boolean;
  can_take_task?: boolean;
  can_change_admin?: boolean;
  can_edit?: boolean;
  can_act?: boolean;
}

/** Main project view (`GET /admin/design-projects/{project}`). */
export interface DesignProjectDetail {
  id: number;
  invoice_item_id: number;
  status: DesignProjectStatus;
  status_label: string;
  product_name: string;
  // sady: شناسه محصول برای مودال «جزییات بیشتر»
  bundle_id?: number | null;
  product_type: string;
  description?: string | null;
  image?: string | null;
  customer_name: string;
  order_quantity: number;
  bom_item_count: number;
  delivery_date: string;
  progress: DesignProjectProgress;
  parts: DesignProjectPart[];
  items: DesignProjectItem[];
  final_brief?: DesignFinalBrief | null;
  approved_at?: string | null;
}
