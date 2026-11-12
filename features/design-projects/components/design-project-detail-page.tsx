"use client";

// features/design-projects/components/design-project-detail-page.tsx
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Checklist, type ChecklistStep } from "@/components/ui/checklist";
import { useDesignProject } from "../hooks/use-design-projects";
import { BomItemsTable } from "./bom-items-table";
import { DesignProjectInfoCard } from "./design-project-info-card";
import type { DesignPartStatus, DesignProjectPart } from "../types";

/**
 * Maps the server-derived part status (design-operation.md §4) onto the shared
 * checklist. The status itself is never re-derived on the client.
 */
const PART_STATUS_META: Record<
  DesignPartStatus,
  Pick<ChecklistStep, "status" | "statusTone" | "done">
> = {
  not_applicable: { status: "pending", statusTone: "gray", done: false },
  supplier_rejected: { status: "rejected", statusTone: "red", done: false },
  supplier_approved: { status: "done", statusTone: "green", done: true },
  awaiting_supplier: { status: "current", statusTone: "amber", done: true },
  design_approved: { status: "done", statusTone: "green", done: true },
  not_started: { status: "pending", statusTone: "gray", done: false },
};

/** Part keys that have a dedicated workspace route under the project. */
const PART_ROUTES: Record<string, string> = {
  needs_file: "mandatory",
  custom_print: "custom-print",
  branding: "branding",
  final_brief: "brief",
};

/**
 * The backend `action.label` is currently emitted as `?????` for some statuses,
 * so resolve the button text from the stable action key instead.
 */
const PART_ACTION_LABELS: Record<string, string> = {
  review: "بررسی",
  details: "مشاهده",
  view: "مشاهده",
  none: "—",
};

function partActionLabel(part: DesignProjectPart): string {
  const key = part.action?.key;
  if (key && PART_ACTION_LABELS[key]) return PART_ACTION_LABELS[key];
  return part.action?.label ?? "بررسی";
}

function partStep(
  part: DesignProjectPart,
  onOpen: (part: DesignProjectPart) => void
): ChecklistStep {
  const meta = PART_STATUS_META[part.status ?? "not_started"];

  return {
    key: part.key,
    title: part.label,
    description: part.description,
    ...meta,
    done: part.done ?? meta.done,
    statusLabel: part.status_label,
    action: (
      <Button
        variant="outline"
        size="sm"
        onClick={() => onOpen(part)}
      >
        {partActionLabel(part)}
      </Button>
    ),
  };
}

export function DesignProjectDetailPage({ id }: { id: number }) {
  const router = useRouter();
  const { data: project, isLoading } = useDesignProject(id);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!project) return null;

  // Parts with no matching rows come back as `not_applicable` / `applicable = false`.
  // The `progress.total === 0` check is a safety net for a lagging backend.
  const applicableParts = project.parts.filter((part) => {
    if (part.applicable === false || part.status === "not_applicable") {
      return false;
    }
    if (part.key !== "final_brief" && part.progress?.total === 0) {
      return false;
    }
    return true;
  });

  const steps = applicableParts.map((part) =>
    partStep(part, (target) => {
      const segment = PART_ROUTES[target.key];
      if (segment) {
        router.push(`/dashboard/design/${id}/${segment}`);
      } else {
        toast.info("این بخش به‌زودی اضافه می‌شود.");
      }
    })
  );
  const doneCount = applicableParts.filter((part) => part.done).length;

  return (
    <div className="flex w-full flex-col gap-4">
      <DesignProjectInfoCard project={project} />

      <BomItemsTable items={project.items ?? []} />

      <Checklist
        title="چک‌لیست طراحی"
        done={doneCount}
        total={applicableParts.length}
        steps={steps}
        className="bg-white"
      />
    </div>
  );
}
