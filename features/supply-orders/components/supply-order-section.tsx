"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Plus } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable, useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { SUPPLY_ORDER_STATUSES } from "@/lib/enums";
import {
  canActSupplyOrders,
  canViewWarehouses,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useSuppliers } from "@/features/reference-data/hooks/use-reference-data";
import { useWarehouses } from "@/features/warehouses/hooks/use-warehouses";
import { useSupplyOrders } from "../hooks/use-supply-orders";
import {
  supplyOrderDisplayStatus,
  supplyOrderOverallStatusTone,
  type SupplyOrder,
  type SupplyOrderStatus,
} from "../types";

const columnHelper = createServerColumnHelper<SupplyOrder>();

const LABEL_OPTIONS = [
  { value: "normal", label: "عادی" },
  { value: "delayed", label: "تاخیر" },
  { value: "complementary", label: "تکمیلی" },
];

export function SupplyOrderSection() {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canAct = canActSupplyOrders(permissions);
  const canViewWarehouseList = canViewWarehouses(permissions);
  const [status, setStatus] = useState<string>();
  const [supplierId, setSupplierId] = useState<number>();
  const [warehouseId, setWarehouseId] = useState<number>();
  const [label, setLabel] = useState<string>();

  const {
    page,
    perPage,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useSupplyOrders({
    page,
    per_page: perPage,
    status: status as SupplyOrderStatus | undefined,
    supplier_id: supplierId,
    warehouse_id: warehouseId,
    label: label as
      | "normal"
      | "delayed"
      | "complementary"
      | undefined,
  });
  const { data: suppliersData } = useSuppliers({ per_page: 100 });
  const { data: warehousesData } = useWarehouses(
    { per_page: 100 },
    canViewWarehouseList
  );

  const supplierOptions = useMemo(
    () =>
      (suppliersData?.data ?? []).map((supplier) => ({
        value: supplier.id,
        label: supplier.name,
      })),
    [suppliersData]
  );
  const warehouseOptions = useMemo(
    () =>
      (warehousesData?.data ?? []).map((warehouse) => ({
        value: warehouse.id,
        label: warehouse.name,
      })),
    [warehousesData]
  );

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.display({
          id: "products",
          header: "کالا",
          cell: ({ row }) => (row.original.products ?? []).join("، ") || "—",
        }),
        columnHelper.accessor("total_quantity", {
          header: "تعداد",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "supplier",
          header: "تأمین‌کننده",
          cell: ({ row }) => {
            const order = row.original;
            const name = order.supplier?.name ?? order.supplier_name ?? "—";
            return (
              <div className="flex flex-col items-start gap-1">
                <span>{name}</span>
                {order.supplier?.is_profile_completed === false && (
                  <Badge tone="amber">اطلاعات ناقص</Badge>
                )}
              </div>
            );
          },
        }),
        columnHelper.display({
          id: "warehouse",
          header: "انبار",
          cell: ({ row }) =>
            row.original.warehouse?.name ?? row.original.warehouse_name ?? "—",
        }),
        columnHelper.display({
          id: "status",
          header: "وضعیت",
          cell: ({ row }) => {
            const order = row.original;
            const display = supplyOrderDisplayStatus(order);
            return (
              <div className="flex flex-col items-start gap-1">
                <Badge tone={supplyOrderOverallStatusTone(display.status)}>
                  {display.label}
                </Badge>
                {order.is_delayed && <Badge tone="red">تاخیر</Badge>}
                {order.has_discrepancy && (
                  <Badge tone="amber">مغایرت</Badge>
                )}
              </div>
            );
          },
        }),
        columnHelper.display({
          id: "settlement_method",
          header: "نحوه خرید",
          cell: ({ row }) => {
            const method = row.original.settlement_method;
            if (method === "credit") return "اعتباری/مدت‌دار";
            if (method === "cash") return "نقدی";
            return "—";
          },
        }),
        columnHelper.display({
          id: "label",
          header: "نوع سفارش",
          cell: ({ row }) => {
            const value = row.original.label;
            if (!value) return "—";
            const tone =
              value === "delayed"
                ? "amber"
                : value === "complementary"
                  ? "blue"
                  : "gray";
            return (
              <Badge tone={tone}>
                {row.original.label_label ?? value}
              </Badge>
            );
          },
        }),
        columnHelper.accessor("items_count", {
          header: "اقلام",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.accessor("ordered_at", {
          header: "تاریخ سفارش",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <div className="flex items-center gap-1">
              <ActionIcon
                icon={Eye}
                label="مشاهده"
                tone="blue"
                onClick={() =>
                  router.push(`/dashboard/supply-orders/${row.original.id}`)
                }
              />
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

  const metrics = data?.meta?.metrics;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="سفارش‌های تامین"
        description="مدیریت سفارش‌های خرید کالا از تأمین‌کنندگان"
      >
        {canAct && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => router.push("/dashboard/supply-orders/create")}
          >
            <Plus className="h-4 w-4" />
            سفارش جدید
          </Button>
        )}
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="درخواست جدید" value={metrics?.new ?? 0} />
        <StatCard
          label="در حال بررسی"
          value={metrics?.in_progress ?? 0}
          tone="blue"
        />
        <StatCard
          label="در انتظار پاسخ تامین‌کننده"
          value={metrics?.awaiting_supplier ?? 0}
          tone="amber"
        />
        <StatCard
          label="تکمیل شده"
          value={metrics?.completed ?? 0}
          tone="green"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:w-48">
          <Select
            instanceId="so-status-filter"
            isClearable
            placeholder="وضعیت"
            options={[...SUPPLY_ORDER_STATUSES]}
            value={
              SUPPLY_ORDER_STATUSES.find((option) => option.value === status) ??
              null
            }
            onChange={(option) => setStatus(option?.value as string | undefined)}
          />
        </div>
        <div className="w-full sm:w-56">
          <Select
            instanceId="so-supplier-filter"
            isClearable
            placeholder="تأمین‌کننده"
            options={supplierOptions}
            value={
              supplierOptions.find((option) => option.value === supplierId) ??
              null
            }
            onChange={(option) =>
              setSupplierId(option ? Number(option.value) : undefined)
            }
          />
        </div>
        <div className="w-full sm:w-56">
          <Select
            instanceId="so-warehouse-filter"
            isClearable
            placeholder="انبار"
            options={warehouseOptions}
            value={
              warehouseOptions.find((option) => option.value === warehouseId) ??
              null
            }
            onChange={(option) =>
              setWarehouseId(option ? Number(option.value) : undefined)
            }
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            instanceId="so-label-filter"
            isClearable
            placeholder="نوع سفارش"
            options={LABEL_OPTIONS}
            value={
              LABEL_OPTIONS.find((option) => option.value === label) ?? null
            }
            onChange={(option) =>
              setLabel(option?.value as string | undefined)
            }
          />
        </div>
      </div>

      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت سفارش‌ها..."
        emptyMessage="سفارشی یافت نشد."
      />
    </div>
  );
}
