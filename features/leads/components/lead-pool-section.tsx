"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/ui/stat-card";
import { Textarea } from "@/components/ui/textarea";
import { useLeadMutations, useLeadPoolStats, useLeads } from "../hooks/use-leads";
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
}

export function LeadPoolSection({
  title,
  description,
  stage,
  statsKey,
  stats,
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
  });
  const { reviveLead } = useLeadMutations();
  const { data: statsData } = useLeadPoolStats(statsKey);

  const [reviveTarget, setReviveTarget] = useState<Lead | null>(null);
  const [contactResult, setContactResult] = useState("");
  const [newSla, setNewSla] = useState("");
  const [notes, setNotes] = useState("");

  const openRevive = (lead: Lead) => {
    setReviveTarget(lead);
    setContactResult("");
    setNewSla("");
    setNotes("");
  };

  const submitRevive = () => {
    if (!reviveTarget) return;
    reviveLead.mutate(
      {
        id: reviveTarget.id,
        payload: {
          contact_result: contactResult.trim() || undefined,
          new_sla: newSla.trim() || undefined,
          notes: notes.trim() || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("لید بازگردانی شد");
          setReviveTarget(null);
        },
        onError: () => toast.error("خطا در بازگردانی لید"),
      }
    );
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
        onRevive={
          stage === "cold_pool" || stage === "death_pool"
            ? openRevive
            : undefined
        }
        isLoading={isLoading}
      />

      <Modal
        open={!!reviveTarget}
        onClose={() => setReviveTarget(null)}
        title="بازگردانی لید"
        description={reviveTarget?.organization_name ?? undefined}
      >
        <div className="space-y-4">
          <FormField label="نتیجه تماس">
            <Input
              value={contactResult}
              onChange={(e) => setContactResult(e.target.value)}
            />
          </FormField>
          <FormField label="SLA جدید">
            <Input value={newSla} onChange={(e) => setNewSla(e.target.value)} />
          </FormField>
          <FormField label="یادداشت">
            <Textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button variant="ghost" onClick={() => setReviveTarget(null)}>
              انصراف
            </Button>
            <Button
              variant="primary"
              onClick={submitRevive}
              disabled={reviveLead.isPending}
            >
              {reviveLead.isPending ? "در حال ثبت..." : "بازگردانی"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
