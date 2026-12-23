"use client";

import Link from "next/link";
import { ChevronRight, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import {
  canDecideSupplierApproval,
  canViewApprovalRequests,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useSupplierDetail } from "../hooks/use-suppliers";
import type { Supplier } from "../types/supplier.types";
import { SupplierApprovalPanel } from "./supplier-approval-panel";
import { supplierDisplayName } from "./supplier-overview-cards";
import { SupplierStatusBadge } from "./supplier-status-badge";

function SupplierCreationBrief({ supplier }: { supplier: Supplier }) {
  const isLegal = supplier.nature === "legal";
  const categories = supplier.categories ?? [];
  const workAreas = supplier.work_areas ?? [];

  return (
    <SectionCard title="اطلاعات پایه تأمین‌کننده">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone="blue">{isLegal ? "حقوقی" : "حقیقی"}</Badge>
        <Badge tone={supplier.is_active === false ? "gray" : "green"}>
          {supplier.is_active === false ? "غیرفعال" : "فعال"}
        </Badge>
        <Badge tone={supplier.is_profile_completed ? "green" : "amber"}>
          {supplier.is_profile_completed ? "پروفایل تکمیل شده" : "پروفایل ناقص"}
        </Badge>
        {supplier.is_printed_only && <Badge tone="indigo">فقط چاپی</Badge>}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <InfoRow label="ماهیت تأمین‌کننده" value={isLegal ? "حقوقی" : "حقیقی"} />
          <InfoRow label="کد سپیدار" value={supplier.supplier_sepidar_code} />
          {isLegal ? (
            <InfoRow
              label="نام تامین‌کننده (حقوقی)"
              value={supplier.legal_name}
            />
          ) : (
            <InfoRow
              label="نام تامین‌کننده (حقیقی)"
              value={supplier.supplier_name}
            />
          )}
          <InfoRow label="نام و نام خانوادگی رابط" value={supplier.contact_name} />
          <InfoRow label="شماره همراه رابط" value={supplier.contact_mobile} />
          <InfoRow label="آدرس مرکزی شرکت" value={supplier.head_office_address} />
        </div>

        <div>
          <InfoRow
            label="فقط چاپی"
            value={supplier.is_printed_only ? "بله" : "خیر"}
          />
          <InfoRow
            label="کارشناس تأمین"
            value={
              supplier.assigned_admin?.full_name ??
              (supplier.assigned_admin_id
                ? `#${supplier.assigned_admin_id}`
                : undefined)
            }
          />
          <div className="border-b border-gray-100 py-2">
            <p className="mb-2 text-xs text-gray-500">دسته‌بندی</p>
            {categories.length === 0 ? (
              <p className="text-xs text-gray-400">—</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <Badge key={category.id} tone="indigo">
                    {category.name}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          <div className="py-2">
            <p className="mb-2 text-xs text-gray-500">حوزه کاری</p>
            {workAreas.length === 0 ? (
              <p className="text-xs text-gray-400">—</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {workAreas.map((area) => (
                  <Badge key={area.id} tone="blue">
                    {area.name}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

/** Dedicated supplier approval screen (flat approval, docs/flows/11-suppliers.md §13). */
export function SupplierApprovalPage({ supplierId }: { supplierId: number }) {
  const { data: supplier, isLoading } = useSupplierDetail(supplierId);
  const { data: permissions, isLoading: permissionsLoading } = usePermissions();

  const canView = canViewApprovalRequests(permissions);
  const canDecide = canDecideSupplierApproval(permissions, supplier);

  if (isLoading || permissionsLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!canView) {
    return (
      <div className="w-full space-y-6">
        <PageHeader title="تأیید تأمین‌کننده" />
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          شما مجاز به مشاهده درخواست‌های تأیید نیستید.
        </p>
      </div>
    );
  }

  if (!supplier) return null;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={supplierDisplayName(supplier)}
        description="بررسی اطلاعات پایه تأمین‌کننده و تصمیم‌گیری"
      >
        <SupplierStatusBadge status={supplier.status} />
        <Link
          href="/dashboard/approval-requests"
          className="inline-flex items-center gap-1 text-sm font-semibold text-main-600 hover:underline"
        >
          <ChevronRight className="h-4 w-4" />
          بازگشت به فهرست
        </Link>
      </PageHeader>

      <SupplierCreationBrief supplier={supplier} />

      {supplier.status === "pending_approval" && canDecide && (
        <SupplierApprovalPanel supplier={supplier} />
      )}

      {supplier.status !== "pending_approval" && (
        <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
          این تأمین‌کننده قبلاً بررسی شده است.
        </p>
      )}

      {supplier.status === "rejected" &&
        (supplier.rejection_reason_title || supplier.rejection_notes) && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-semibold text-red-800">
              دلیل رد تأمین‌کننده
            </p>
            {supplier.rejection_reason_title && (
              <p className="mt-1 text-sm font-medium text-red-700">
                {supplier.rejection_reason_title}
              </p>
            )}
            {supplier.rejection_notes && (
              <p className="mt-1 text-xs text-red-600">
                {supplier.rejection_notes}
              </p>
            )}
          </div>
        )}
    </div>
  );
}
