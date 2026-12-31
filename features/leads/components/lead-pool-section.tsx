"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { getApiErrorMessage } from "@/lib/utils";
import { useLeadMutations, useLeadPoolStats, useLeads } from "../hooks/use-leads";
import { ColdLeadActionModal } from "./cold-lead-action-modal";
import { LeadTable } from "./lead-table";
import type { Lead, LeadQueryParams } from "../types";

interface PoolStatDef {
  key: string;
  label: string;
  tone?: "default" | "green" | "amber" | "red" | "blue";
}

interface LeadPoolSectionProps {
  title: string;
  description: string;
  /** Lead stage to filter the list by (base_pool / cold_pool / death_pool). */
  stage: string;
  /** Key for GET /leads/pool-stats (pool / cold_pool / death_pool). */
  statsKey: string;
  stats: PoolStatDef[];
  /** sady: فیلتر منبع استخر سرد (marketing / sales / crm) */
  coldPoolSource?: string;
}

export function LeadPoolSection({
  title,
  description,
  stage,
  statsKey,
  stats,
  coldPoolSource,
}: LeadPoolSectionProps) {
  const {
    page,
    perPage,
    sortBy,
    sortDir,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useLeads({
    page,
    per_page: perPage,
    sort_by: sortBy as LeadQueryParams["sort_by"],
    sort_dir: sortDir,
    stage,
    ...(coldPoolSource ? { cold_pool_source: coldPoolSource } : {}),
  });
  const { returnToColdPool } = useLeadMutations();
  const { data: statsData } = useLeadPoolStats(statsKey);

  // sady: مودال تعیین تکلیف لید سرد (ارزیاب / استخر خاموش)
  const [coldTarget, setColdTarget] = useState<Lead | null>(null);

  const handleReturnToCold = (lead: Lead) => {
    returnToColdPool.mutate(lead.id, {
      onSuccess: () => toast.success("لید به استخر سرد بازگشت"),
      onError: (error) =>
        toast.error(getApiErrorMessage(error, "خطا در بازگشت به استخر سرد")),
    });
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader title={title} description={description} />

      <div className="flex flex-col gap-3 sm:flex-row">
        {stats.map((stat) => (
          <StatCard
            key={stat.key}
            label={stat.label}
            value={statsData?.[stat.key] ?? 0}
            tone={stat.tone}
          />
        ))}
      </div>

      <LeadTable
        data={data?.data ?? []}
        totalRecords={data?.meta?.total ?? 0}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        onColdAction={stage === "cold_pool" ? setColdTarget : undefined}
        onReturnToCold={stage === "death_pool" ? handleReturnToCold : undefined}
        isLoading={isLoading}
        showAssignmentControl={false}
      />

      <ColdLeadActionModal
        lead={coldTarget}
        open={coldTarget !== null}
        onClose={() => setColdTarget(null)}
      />
    </div>
  );
}
