"use client";

// features/operation-decisions/components/operation-decisions-page.tsx
import { useMemo, useState } from "react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import {
  DataTable,
  DataTableSearch,
  useDataTableParams,
} from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterPills } from "@/components/ui/filter-pills";
import { StatCard } from "@/components/ui/stat-card";
import {
  can,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useOperationDecisionStats,
  useOperationDecisions,
} from "../hooks/use-operation-decisions";
import {
  DELAY_CAUSE_LABELS,
  SUPPLY_DECISION_LABELS,
  type DelayCause,
  type OperationDecision,
  type OperationDecisionStatus,
} from "../types";
import { OperationDecisionModal } from "./operation-decision-modal";

const columnHelper = createServerColumnHelper<OperationDecision>();

const DELAY_CAUSE_OPTIONS = [
  { value: "all", label: "همه" },
  ...Object.entries(DELAY_CAUSE_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

function sourceLabel(sourceType: string) {
  if (sourceType.includes("SupplyOrder")) return "سفارش تامین";
  if (sourceType.includes("ProductionBatch")) return "بچ تولید";
  return sourceType;
}

export function OperationDecisionsPage() {
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "operation-decisions.manage");
  const [delayCause, setDelayCause] = useState("all");
  const [status, setStatus] = useState("pending");
  const [selectedDecision, setSelectedDecision] =
    useState<OperationDecision | null>(null);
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

  // sady: آمار وضعیت‌ها برای کارت‌های بالای صفحه
  const { data: stats } = useOperationDecisionStats();

  const handleStatusChange = (next: string) => {
    setStatus(next);
    resetToFirstPage();
  };

  const { data, isLoading } = useOperationDecisions({
    page,
    per_page: perPage,
    search: searchQuery,
    delay_cause:
      delayCause === "all" ? undefined : (delayCause as DelayCause),
    status:
      status === "all" ? undefined : (status as OperationDecisionStatus),
  });

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.display({
          id: "status",
          header: "وضعیت",
          cell: ({ row }) => (
            <Badge
              tone={row.original.status === "pending" ? "amber" : "green"}
            >
              {row.original.status_label ??
                (row.original.status === "pending"
                  ? "در انتظار"
                  : "تکمیل شده")}
            </Badge>
          ),
        }),
        columnHelper.accessor("invoice_id", {
          header: "فاکتور",
          cell: (info) => info.getValue(),
        }),
        columnHelper.display({
          id: "source",
          header: "منبع",
          cell: ({ row }) => sourceLabel(row.original.source_type),
        }),
        columnHelper.display({
          id: "delay_cause",
          header: "علت تاخیر",
          cell: ({ row }) => (
            <Badge tone="amber">
              {row.original.delay_cause_label ??
                DELAY_CAUSE_LABELS[row.original.delay_cause]}
            </Badge>
          ),
        }),
        columnHelper.accessor("delayed_quantity", {
          header: "مقدار تاخیر",
          cell: (info) => info.getValue(),
        }),
        columnHelper.display({
          id: "supply_decision",
          header: "تصمیم تامین",
          cell: ({ row }) => (
            <div className="flex flex-col gap-0.5">
              <span>
                {SUPPLY_DECISION_LABELS[row.original.supply_decision]}
              </span>
              {row.original.supplier?.name && (
                <span className="text-[10px] text-gray-500">
                  {row.original.supplier.name}
                </span>
              )}
            </div>
          ),
        }),
        columnHelper.display({
          id: "slot",
          header: "شیفت تولید",
          cell: ({ row }) =>
            row.original.production_slot
              ? `${row.original.production_slot.date} — ${row.original.production_slot.shift_label}`
              : "—",
        }),
        columnHelper.display({
          id: "delayed",
          header: "مقصد تاخیر",
          cell: ({ row }) => {
            const orders = row.original.delayed_supply_orders ?? [];
            if (orders.length > 0) {
              return (
                <div className="flex flex-col gap-0.5">
                  {orders.map((order) => (
                    <span key={order.id} className="text-[11px]">
                      سفارش #{order.id} ({order.status_label ?? order.status})
                    </span>
                  ))}
                </div>
              );
            }
            if (
              row.original.delayed_batch &&
              row.original.delayed_batch.status !== "cancelled"
            ) {
              return (
                <span className="text-[11px]">
                  بچ #{row.original.delayed_batch.id}
                </span>
              );
            }
            return "—";
          },
        }),
        columnHelper.accessor("decided_at", {
          header: "زمان تصمیم",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) =>
            row.original.status === "pending" ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setSelectedDecision(row.original)}
              >
                {canManage ? "ثبت تصمیم" : "مشاهده"}
              </Button>
            ) : (
              <span className="text-[10px] text-gray-400">—</span>
            ),
        }),
      ]),
    [canManage]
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
    <div className="w-full space-y-6">
      <PageHeader
        title="تصمیم‌های عملیات"
        description="تصمیم‌های تاخیر تامین و شیفت تولید"
      />

      {/* sady: کارت‌های وضعیت — کلیک روی هر کارت فیلتر وضعیت را تغییر می‌دهد */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="کل"
          value={stats?.total ?? 0}
          onClick={() => handleStatusChange("all")}
          active={status === "all"}
        />
        <StatCard
          label="در انتظار تصمیم"
          value={stats?.pending ?? 0}
          tone="amber"
          onClick={() => handleStatusChange("pending")}
          active={status === "pending"}
        />
        <StatCard
          label="تصمیم‌گیری شده"
          value={stats?.completed ?? 0}
          tone="green"
          onClick={() => handleStatusChange("completed")}
          active={status === "completed"}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <FilterPills
            options={DELAY_CAUSE_OPTIONS}
            value={delayCause}
            onChange={(next) => {
              setDelayCause(next);
              resetToFirstPage();
            }}
          />
        </div>
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجو..."
        />
      </div>

      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت تصمیم‌ها..."
        emptyMessage="تصمیمی یافت نشد."
      />

      {selectedDecision && (
        <OperationDecisionModal
          open={selectedDecision != null}
          onClose={() => setSelectedDecision(null)}
          source={
            selectedDecision.source_type.includes("SupplyOrder")
              ? "supply_order"
              : "production_batch"
          }
          sourceId={selectedDecision.source_id}
          defaultDelayCause={selectedDecision.delay_cause}
          defaultQuantity={selectedDecision.delayed_quantity}
          sameSupplierName={selectedDecision.supplier?.name}
          decision={selectedDecision}
        />
      )}
    </div>
  );
}
