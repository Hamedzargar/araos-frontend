"use client";

import { Badge } from "@/components/ui/badge";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import type { Supplier } from "../types/supplier.types";
import { SupplierStatusBadge } from "./supplier-status-badge";
import { supplierDisplayName } from "./supplier-overview-cards";

/** Compact read-only summary shown above the completion form. */
export function SupplierCompletionSummary({ supplier }: { supplier: Supplier }) {
  const isLegal = supplier.nature === "legal";
  const categories = supplier.categories ?? [];
  const workAreas = supplier.work_areas ?? [];
  const phones = supplier.phones ?? [];
  const bankAccounts = supplier.bank_accounts ?? [];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SectionCard title="اطلاعات تأمین‌کننده">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-bold text-gray-900">
            {supplierDisplayName(supplier)}
          </h2>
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
        <InfoRow label="نام و نام خانوادگی رابط" value={supplier.contact_name} />
        <InfoRow label="شماره همراه رابط" value={supplier.contact_mobile} />
        <InfoRow label="آدرس مرکزی شرکت" value={supplier.head_office_address} />
      </SectionCard>

      <SectionCard title="دسته‌بندی و حوزه کاری">
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-medium text-gray-500">دسته‌بندی</p>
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
          <div>
            <p className="mb-2 text-xs font-medium text-gray-500">حوزه کاری</p>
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
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-gray-50 px-3 py-2">
              <p className="text-xs text-gray-500">شماره‌های ثبت‌شده</p>
              <p className="text-sm font-bold text-gray-900">
                {phones.length.toLocaleString("fa-IR")}
              </p>
            </div>
            <div className="rounded-lg bg-gray-50 px-3 py-2">
              <p className="text-xs text-gray-500">حساب‌های بانکی</p>
              <p className="text-sm font-bold text-gray-900">
                {bankAccounts.length.toLocaleString("fa-IR")}
              </p>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
