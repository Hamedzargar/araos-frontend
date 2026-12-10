"use client";

import { useRouter } from "next/navigation";
import { useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { useSecondLeadQueue } from "../hooks/use-leads";
import type { Lead, LeadQueryParams } from "../types";
import { SecondLeadTable } from "./second-lead-table";

export function SecondLeadsPage() {
  const router = useRouter();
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

  const { data, isLoading } = useSecondLeadQueue({
    page,
    per_page: perPage,
    sort_by: sortBy as LeadQueryParams["sort_by"],
    sort_dir: sortDir,
  });

  const openReview = (lead: Lead) =>
    router.push(`/dashboard/crm/second-leads/${lead.id}`);

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="ارزیابی لیدهای دوم"
        description="لیدهای دوم مشتریان موجود که هنوز ارزیابی نشده‌اند"
      />

      <SecondLeadTable
        data={data?.data ?? []}
        totalRecords={data?.meta?.total ?? 0}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        onReview={openReview}
        isLoading={isLoading}
      />
    </div>
  );
}
