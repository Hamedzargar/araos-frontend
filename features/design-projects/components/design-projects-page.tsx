"use client";

// features/design-projects/components/design-projects-page.tsx
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable, DataTableSearch, useDataTableParams } from "@/features/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { useDesignProjects } from "../hooks/use-design-projects";
import {
  DESIGN_PROJECT_STATUSES,
  type DesignProjectRow,
  type DesignProjectStatus,
} from "../types";

const columnHelper = createServerColumnHelper<DesignProjectRow>();

export function DesignProjectsPage() {
  const router = useRouter();
  const [status, setStatus] = useState<DesignProjectStatus>();

  const {
    page,
    perPage,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
    resetToFirstPage,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useDesignProjects({
    page,
    per_page: perPage,
    status,
    search: searchQuery,
  });

  const metrics = data?.meta?.metrics;

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("product_name", {
          header: "محصول",
          cell: (info) => (
            <span className="font-medium text-gray-800">{info.getValue()}</span>
          ),
        }),
        columnHelper.accessor("product_type", {
          header: "نوع محصول",
          cell: (info) => (
            <span className="text-gray-600" dir="ltr">
              {info.getValue()?.toUpperCase()}
            </span>
          ),
        }),
        columnHelper.accessor("customer_name", {
          header: "مشتری",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("delivery_date", {
          header: "تاریخ تحویل سفارش",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "status",
          header: "وضعیت",
          cell: ({ row }) => {
            const { approved, total, remaining } = row.original.progress;
            const done =
              remaining != null
                ? remaining === 0
                : total > 0 && approved >= total;
            return (
              <Badge tone={done ? "green" : "amber"}>
                {done ? "انجام شده" : "نیازمند اقدام"}
              </Badge>
            );
          },
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <div className="text-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  router.push(`/dashboard/design/${row.original.id}`)
                }
              >
                {row.original.action.label}
              </Button>
            </div>
          ),
        }),
      ]),
    [router]
  );

  const table = useServerTable({
    data: data?.data ?? [],
    columns,
    totalRecords: data?.meta?.total ?? 0,
    pagination,
    sorting,
    onPaginationChange: handlePaginationChange,
    onSortingChange: handleSortingChange,
  });

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="border-b border-gray-200 pb-4 text-right">
        <h1 className="text-xl font-bold text-gray-900">
          داشبورد عملیات دیزاین
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="کل پروژه‌های ورودی"
          value={metrics?.total_incoming_projects ?? 0}
        />
        <StatCard
          label="در حال طراحی"
          value={metrics?.projects_in_design ?? 0}
          tone="blue"
        />
        <StatCard
          label="نزدیک به موعد"
          value={metrics?.projects_due_soon ?? 0}
          tone="amber"
        />
        <StatCard
          label="تکمیل شده هفته"
          value={metrics?.projects_completed_this_week ?? 0}
          tone="green"
        />
      </div>

      <SectionCard
        headerStyle="bar"
        title="پروژه‌ها"
        contentClassName="p-0"
        action={
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="w-full sm:w-48">
              <Select
                instanceId="design-status-filter"
                isClearable
                placeholder="وضعیت"
                options={[...DESIGN_PROJECT_STATUSES]}
                value={
                  DESIGN_PROJECT_STATUSES.find(
                    (option) => option.value === status
                  ) ?? null
                }
                onChange={(option) => {
                  setStatus(option?.value as DesignProjectStatus | undefined);
                  resetToFirstPage();
                }}
              />
            </div>
            <DataTableSearch
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="جست‌وجوی محصول"
            />
          </div>
        }
      >
        <DataTable
          table={table}
          isLoading={isLoading}
          loadingMessage="در حال دریافت پروژه‌ها..."
          emptyMessage="پروژه‌ای یافت نشد."
        />
      </SectionCard>
    </div>
  );
}
