"use client";

import { useState } from "react";
import { Download, Loader2, ShieldX } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { useAuditLogs, useExportAuditLogs } from "../hooks/use-audit-logs";
import { AuditLogTable } from "./audit-log-table";
import { AuditLogDetailModal } from "./audit-log-detail-modal";
import { AuditLog, AuditLogQueryParams } from "../types";

function isForbidden(error: unknown): boolean {
  return (error as { response?: { status?: number } })?.response?.status === 403;
}

export function AuditLogSection() {
  const [filters, setFilters] = useState({
    action: "",
    actor_id: "",
    subject_type: "",
    from: "",
    to: "",
  });
  const [detailLog, setDetailLog] = useState<AuditLog | null>(null);
  const { mutate: exportLogs, isPending: isExporting } = useExportAuditLogs();

  const {
    page,
    perPage,
    sortBy,
    sortDir,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  const params: AuditLogQueryParams = {
    page,
    per_page: perPage,
    sort_by: sortBy,
    sort_dir: sortDir,
    q: searchQuery,
    action: filters.action || undefined,
    actor_id: filters.actor_id ? Number(filters.actor_id) : undefined,
    subject_type: filters.subject_type || undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
  };

  const { data, isLoading, isError, error } = useAuditLogs(params);

  const updateFilter = (key: keyof typeof filters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    handlePaginationChange({ ...pagination, pageIndex: 0 });
  };

  const handleExport = () => {
    exportLogs(params, {
      onSuccess: (blob) => {
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = "audit-logs.ndjson";
        anchor.click();
        URL.revokeObjectURL(url);
      },
    });
  };

  if (isError && isForbidden(error)) {
    return (
      <div className="w-full space-y-6">
        <PageHeader
          title="گزارش رویدادها"
          description="ثبت و مشاهده رویدادهای سیستم (فقط مدیر کل)"
        />
        <div className="flex flex-col items-center justify-center rounded-xl border border-red-100 bg-red-50 px-6 py-16 text-center">
          <ShieldX className="h-10 w-10 text-red-400" />
          <h3 className="mt-4 text-base font-semibold text-red-800">دسترسی غیرمجاز</h3>
          <p className="mt-1 text-sm text-red-600">
            مشاهده گزارش رویدادها فقط برای مدیر کل مجاز است.
          </p>
        </div>
      </div>
    );
  }

  const filterInputClass = "w-full sm:w-40";

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="گزارش رویدادها"
        description="ثبت و مشاهده رویدادهای سیستم (فقط مدیر کل)"
      >
        <Button variant="primary" size="sm" onClick={handleExport} disabled={isExporting}>
          {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {isExporting ? "در حال دانلود..." : "خروجی NDJSON"}
        </Button>
      </PageHeader>

      <div className="space-y-4 rounded-xl border border-gray-200 p-4">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجو در ابرداده (IP، مرورگر...)..."
        />
        <div className="flex flex-wrap items-end gap-3">
          <div className={filterInputClass}>
            <label className="mb-1 block text-xs text-gray-500">رویداد</label>
            <Input
              placeholder="مثلاً product.updated"
              value={filters.action}
              onChange={(e) => updateFilter("action", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-32">
            <label className="mb-1 block text-xs text-gray-500">شناسه بازیگر</label>
            <Input
              type="number"
              placeholder="actor_id"
              value={filters.actor_id}
              onChange={(e) => updateFilter("actor_id", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-48">
            <label className="mb-1 block text-xs text-gray-500">نوع موضوع</label>
            <Input
              placeholder="مثلاً Product"
              value={filters.subject_type}
              onChange={(e) => updateFilter("subject_type", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-36">
            <label className="mb-1 block text-xs text-gray-500">از تاریخ</label>
            <Input
              type="date"
              value={filters.from}
              onChange={(e) => updateFilter("from", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-36">
            <label className="mb-1 block text-xs text-gray-500">تا تاریخ</label>
            <Input
              type="date"
              value={filters.to}
              onChange={(e) => updateFilter("to", e.target.value)}
            />
          </div>
        </div>
      </div>

      <AuditLogTable
        data={data?.data || []}
        totalRecords={data?.meta?.total || 0}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        onView={setDetailLog}
        isLoading={isLoading}
      />

      <AuditLogDetailModal
        open={!!detailLog}
        onClose={() => setDetailLog(null)}
        log={detailLog}
      />
    </div>
  );
}