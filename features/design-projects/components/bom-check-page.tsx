"use client";

// features/design-projects/components/bom-check-page.tsx
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { useDesignProject } from "../hooks/use-design-projects";
import { BomItemsTable } from "./bom-items-table";
import { DesignProjectInfoCard } from "./design-project-info-card";

/** Read-only BOM rows view (design-operation.md §4). */
export function BomCheckPage({ id }: { id: number }) {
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

  return (
    <div className="flex w-full flex-col gap-4">
      <DesignProjectInfoCard project={project} />

      <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            aria-label="بازگشت"
            onClick={() => router.push(`/dashboard/design/${id}`)}
          >
            <ArrowRight className="h-4 w-4" />
          </Button>
          <h2 className="text-sm font-bold text-gray-900">بررسی اجزای BOM</h2>
        </div>
        <Badge tone="gray">{project.status_label}</Badge>
      </div>

      <SectionCard
        headerStyle="bar"
        title="اجزای محصول"
        contentClassName="flex flex-col gap-5 p-6"
      >
        <BomItemsTable items={project.items ?? []} />
      </SectionCard>
    </div>
  );
}
