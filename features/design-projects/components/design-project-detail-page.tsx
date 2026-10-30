"use client";

// features/design-projects/components/design-project-detail-page.tsx
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Checklist, type ChecklistStep } from "@/components/ui/checklist";
import { useDesignProject } from "../hooks/use-design-projects";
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
  supplier_rejected: { status: "rejected", statusTone: "red", done: false },
  supplier_approved: { status: "done", statusTone: "green", done: true },
  awaiting_supplier: { status: "current", statusTone: "amber", done: true },
  design_approved: { status: "done", statusTone: "green", done: true },
  not_started: { status: "pending", statusTone: "gray", done: false },
};

/** Part keys that have a dedicated workspace route under the project. */
const PART_ROUTES: Record<string, string> = {
  bom_review: "bom",
  mandatory: "mandatory",
  custom_print: "custom-print",
  branding: "branding",
  final_brief: "brief",
};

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
        {part.action?.label ?? "بررسی"}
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

  const steps = project.parts.map((part) =>
    partStep(part, (target) => {
      const segment = PART_ROUTES[target.key];
      if (segment) {
        router.push(`/dashboard/design/${id}/${segment}`);
      } else {
        toast.info("این بخش به‌زودی اضافه می‌شود.");
      }
    })
  );
  const doneCount = project.parts.filter((part) => part.done).length;

  return (
    <div className="flex w-full flex-col gap-4">
      <DesignProjectInfoCard project={project} />

      <Checklist
        title="چک‌لیست طراحی"
        done={doneCount}
        total={project.parts.length}
        steps={steps}
        className="bg-white"
      />
    </div>
  );
}
