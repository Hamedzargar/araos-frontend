"use client";

import { Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";
import { Progress } from "@/components/ui/progress";
import { SectionCard } from "@/components/ui/section-card";
import type { Supplier } from "../types/supplier.types";
import { SupplierStatusBadge } from "./supplier-status-badge";

export interface SupplierPerformanceMetric {
  label: string;
  value: number;
}

/**
 * Static placeholders until the supplier evaluation API is available. Rendered
 * in the "خلاصه عملکرد" card and the "شاخص‌های ارزیابی" tab.
 */
export const SUPPLIER_PERFORMANCE: SupplierPerformanceMetric[] = [
  { label: "پایبندی به زمان تحویل", value: 92 },
  { label: "ثبات قیمت", value: 86 },
  { label: "کیفیت", value: 95 },
];

/** Static placeholder — no open-orders endpoint yet. */
export const SUPPLIER_OPEN_ORDERS = 12;

/** Static placeholder — total health score. */
export const SUPPLIER_HEALTH_SCORE = 88;

export function performanceTone(value: number): "green" | "amber" | "red" {
  if (value >= 90) return "green";
  if (value >= 75) return "amber";
  return "red";
}

export function supplierDisplayName(supplier: Supplier) {
  return (
    supplier.legal_name ||
    supplier.supplier_name ||
    supplier.name ||
    "پروفایل تأمین‌کننده"
  );
}

function StatTile({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-gray-50 px-4 py-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 text-lg font-bold text-gray-900">{value}</p>
    </div>
  );
}

interface SupplierOverviewCardsProps {
  supplier: Supplier;
  /** `null` while the connected products are still loading. */
  connectedProductsCount: number | null;
  canEdit?: boolean;
}

export function SupplierOverviewCards({
  supplier,
  connectedProductsCount,
  canEdit = true,
}: SupplierOverviewCardsProps) {
  const isLegal = supplier.nature === "legal";
  const connectedProducts =
    connectedProductsCount == null
      ? "…"
      : connectedProductsCount.toLocaleString("fa-IR");

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[7fr_3fr]">
      <SectionCard>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-gray-900">
              {supplierDisplayName(supplier)}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <SupplierStatusBadge status={supplier.status} />
              <Badge tone="blue">{isLegal ? "حقوقی" : "حقیقی"}</Badge>
              <Badge tone={supplier.is_active === false ? "gray" : "green"}>
                {supplier.is_active === false ? "غیرفعال" : "فعال"}
              </Badge>
              <Badge tone={supplier.is_profile_completed ? "green" : "amber"}>
                {supplier.is_profile_completed ? "پروفایل تکمیل شده" : "پروفایل ناقص"}
              </Badge>
              {supplier.is_printed_only && <Badge tone="indigo">فقط چاپی</Badge>}
            </div>
          </div>
          {canEdit && (
            <LinkButton
              href={`/dashboard/suppliers/${supplier.id}/edit`}
              variant="ghost"
              className="border border-gray-200"
            >
              <Pencil className="h-4 w-4" />
              ویرایش
            </LinkButton>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatTile label="تعداد محصول متصل" value={connectedProducts} />
          <StatTile
            label="سفارش‌های باز"
            value={SUPPLIER_OPEN_ORDERS.toLocaleString("fa-IR")}
          />
          <StatTile
            label="سلامت تأمین‌کننده"
            value={`${SUPPLIER_HEALTH_SCORE.toLocaleString("fa-IR")}٪`}
          />
        </div>
      </SectionCard>

      <SectionCard title="خلاصه عملکرد">
        <div className="space-y-4">
          {SUPPLIER_PERFORMANCE.map((metric) => (
            <div key={metric.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">{metric.label}</span>
                <span className="font-semibold text-gray-900">
                  {metric.value.toLocaleString("fa-IR")}٪
                </span>
              </div>
              <Progress value={metric.value} tone={performanceTone(metric.value)} />
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
