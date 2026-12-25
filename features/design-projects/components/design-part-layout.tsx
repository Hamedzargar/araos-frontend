"use client";

// features/design-projects/components/design-part-layout.tsx
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PART_STATUS_TONE } from "../lib/part-status";
import { DesignProjectInfoCard } from "./design-project-info-card";
import type { DesignProjectDetail } from "../types";

/**
 * Shared shell for every checklist part workspace: the product info card, the
 * part header (status pill + title + back), then the part's content.
 */
export function DesignPartLayout({
  project,
  partKey,
  title,
  statusLabel,
  children,
}: {
  project: DesignProjectDetail;
  partKey: string;
  title?: string;
  statusLabel?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const part = project.parts.find((p) => p.key === partKey);

  return (
    <div className="flex w-full flex-col gap-4">
      <DesignProjectInfoCard project={project} />

      <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            aria-label="بازگشت"
            onClick={() => router.push(`/dashboard/design/${project.id}`)}
          >
            <ArrowRight className="h-4 w-4" />
          </Button>
          <h2 className="text-sm font-bold text-gray-900">
            {title ?? part?.label ?? ""}
          </h2>
        </div>
        <Badge tone={PART_STATUS_TONE[part?.status ?? "not_started"]}>
          {statusLabel ?? part?.status_label ?? "در انتظار"}
        </Badge>
      </div>

      {children}
    </div>
  );
}
