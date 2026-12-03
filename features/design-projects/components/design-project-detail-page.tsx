"use client";

// features/design-projects/components/design-project-detail-page.tsx
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useDesignProject } from "../hooks/use-design-projects";
import { PART_ROUTES } from "../lib/part-status";
import { DesignDeliverablesTable } from "./design-deliverables-table";
import { DesignProjectInfoCard } from "./design-project-info-card";
import type { DesignPartKey } from "../types";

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

  const openPart = (partKey: string, itemId?: number) => {
    const segment = PART_ROUTES[partKey as DesignPartKey];
    if (!segment) return;
    const query = itemId != null ? `?item=${itemId}` : "";
    router.push(`/dashboard/design/${id}/${segment}${query}`);
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <DesignProjectInfoCard project={project} />

      <DesignDeliverablesTable project={project} onOpenPart={openPart} />
    </div>
  );
}
