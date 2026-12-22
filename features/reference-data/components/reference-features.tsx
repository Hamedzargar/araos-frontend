"use client";

import { useState } from "react";
import { ReferenceSection } from "./reference-section";
import { ReferencePageShell } from "./reference-page-shell";
import type { ReferenceField } from "./reference-form";
import type { ReferenceRow } from "../types";
import { Supplier as ReferenceSupplier } from "../types";
import { SupplierStatusBadge } from "@/features/suppliers/components/supplier-status-badge";
import { SupplierImportActions } from "@/features/suppliers/components/supplier-import-actions";
import type { SupplierStatus } from "@/features/suppliers/types/supplier.types";
import {
  can,
  canEditSupplierRecord,
  canManageSupply,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import {
  useBrands,
  useBrandMutations,
  useSuppliers,
  useSupplier,
  useSupplierMutations,
  useBundleTags,
  useBundleTagMutations,
  useBundleBadges,
  useBundleBadgeMutations,
  useUnitOfMeasures,
  useUnitOfMeasureMutations,
  useWorkAreas,
  useWorkAreaMutations,
  useSupplierCategories,
  useSupplierCategoryMutations,
} from "../hooks/use-reference-data";

const brandFields: ReferenceField[] = [
  { name: "name", label: "نام برند", placeholder: "مثلاً: اپل" },
  {
    name: "parent_id",
    label: "برند والد",
    type: "select",
    placeholder: "انتخاب برند والد...",
  },
];

const tagFields: ReferenceField[] = [{ name: "name", label: "نام برچسب", placeholder: "مثلاً: جدید" }];

const badgeFields: ReferenceField[] = [{ name: "name", label: "نام نشان", placeholder: "مثلاً: نفیس" }];

const workAreaFields: ReferenceField[] = [
  { name: "name", label: "نام حوزه کاری", placeholder: "مثلاً: صنایع دستی" },
];

const supplierCategoryFields: ReferenceField[] = [
  { name: "name", label: "نام دسته‌بندی", placeholder: "مثلاً: بسته‌بندی" },
  { name: "is_active", label: "فعال", type: "boolean", hidden: true, defaultValue: true },
];

const supplierFields: ReferenceField[] = [
  { name: "name", label: "نام تأمین‌کننده", placeholder: "نام شرکت یا فرد" },
  { name: "legal_name", label: "نام حقوقی", optional: true },
  { name: "contact_mobile", label: "تلفن همراه", dir: "ltr", placeholder: "۰۹۱۲...", optional: true },
];

const unitOfMeasureFields: ReferenceField[] = [
  { name: "name", label: "نام واحد", placeholder: "مثلاً: عدد، بسته، متر" },
];

interface MutateLike {
  isPending?: boolean;
  mutate: (
    variables: unknown,
    options?: { onSuccess?: () => void; onError?: (error: unknown) => void }
  ) => void;
}

/** Adapts a typed TanStack mutation into the loose shape sections/pages expect. */
function adapt<TPayload>(
  m: {
    isPending?: boolean;
    mutate: (
      variables: TPayload,
      options?: { onSuccess?: () => void; onError?: (error: unknown) => void }
    ) => void;
  }
): MutateLike {
  return {
    isPending: m.isPending,
    mutate: (variables, options) => m.mutate(variables as TPayload, options),
  };
}

function useBrandSectionMutations() {
  const m = useBrandMutations();
  return { delete: m.remove, create: adapt(m.create), update: adapt(m.update) };
}

function useSupplierSectionMutations() {
  return { delete: useSupplierMutations().remove };
}

function useUnitOfMeasureSectionMutations() {
  const m = useUnitOfMeasureMutations();
  return { delete: m.remove, create: adapt(m.create), update: adapt(m.update) };
}

function useBundleTagSectionMutations() {
  const m = useBundleTagMutations();
  return { delete: m.remove, create: adapt(m.create), update: adapt(m.update) };
}

function useBundleBadgeSectionMutations() {
  const m = useBundleBadgeMutations();
  return { delete: m.remove, create: adapt(m.create), update: adapt(m.update) };
}

function useWorkAreaSectionMutations() {
  const m = useWorkAreaMutations();
  return { delete: m.remove, create: adapt(m.create), update: adapt(m.update) };
}

function useSupplierCategorySectionMutations() {
  const m = useSupplierCategoryMutations();
  return { delete: m.remove, create: adapt(m.create), update: adapt(m.update) };
}

export function BrandSection() {
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "products.settings.manage");
  return (
    <ReferenceSection
      title="برندها"
      description="مدیریت برندهای محصولات"
      fields={brandFields}
      editBasePath="/dashboard/products/settings/product-brands"
      resourceKey="product-brands"
      isNested
      tree
      emptyMessage="برندی یافت نشد."
      canCreate={canManage}
      canEditRow={() => canManage}
      canDeleteRow={() => canManage}
      useList={useBrands}
      useMutations={useBrandSectionMutations}
    />
  );
}

export function BundleTagSection() {
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "bundles.settings.manage");
  return (
    <ReferenceSection
      title="برچسب باندل"
      description="مدیریت برچسب‌های باندل"
      fields={tagFields}
      editBasePath="/dashboard/bundles/settings/tags"
      resourceKey="bundle-tags"
      emptyMessage="برچسب باندلی یافت نشد."
      canCreate={canManage}
      canEditRow={() => canManage}
      canDeleteRow={() => canManage}
      useList={useBundleTags}
      useMutations={useBundleTagSectionMutations}
    />
  );
}

export function BundleBadgeSection() {
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "bundles.settings.manage");
  return (
    <ReferenceSection
      title="نشان باندل"
      description="مدیریت نشان‌های باندل"
      fields={badgeFields}
      editBasePath="/dashboard/bundles/settings/badges"
      resourceKey="bundle-badges"
      emptyMessage="نشان باندلی یافت نشد."
      canCreate={canManage}
      canEditRow={() => canManage}
      canDeleteRow={() => canManage}
      useList={useBundleBadges}
      useMutations={useBundleBadgeSectionMutations}
    />
  );
}

export function WorkAreaSection() {
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "supply.settings.manage");
  return (
    <ReferenceSection
      title="حوزه‌های کاری"
      description="مدیریت حوزه‌های کاری تأمین‌کنندگان"
      fields={workAreaFields}
      editBasePath="/dashboard/suppliers/settings/work-areas"
      resourceKey="work-areas"
      emptyMessage="حوزه کاری‌ای یافت نشد."
      canCreate={canManage}
      canEditRow={() => canManage}
      canDeleteRow={() => canManage}
      useList={useWorkAreas}
      useMutations={useWorkAreaSectionMutations}
    />
  );
}

export function SupplierCategorySection() {
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "supply.settings.manage");
  return (
    <ReferenceSection
      title="دسته‌بندی تأمین‌کنندگان"
      description="مدیریت دسته‌بندی‌های تأمین‌کنندگان"
      fields={supplierCategoryFields}
      editBasePath="/dashboard/suppliers/settings/categories"
      resourceKey="supplier-categories"
      emptyMessage="دسته‌بندی‌ای یافت نشد."
      canCreate={canManage}
      canEditRow={() => canManage}
      canDeleteRow={() => canManage}
      useList={useSupplierCategories}
      useMutations={useSupplierCategorySectionMutations}
    />
  );
}

const STATUS_FILTER_OPTIONS: { value: SupplierStatus | "all"; label: string }[] = [
  { value: "all", label: "همه وضعیت‌ها" },
  { value: "pending_approval", label: "در انتظار تأیید" },
  { value: "approved", label: "تأیید شده" },
  { value: "rejected", label: "رد شده" },
];

export function SupplierSection() {
  const [statusFilter, setStatusFilter] = useState<SupplierStatus | "all">("all");
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const canDelete = canManageSupply(permissions);

  return (
    <ReferenceSection
      title="تأمین‌کنندگان"
      description="مدیریت تأمین‌کنندگان محصولات"
      createHref="/dashboard/suppliers/create"
      createLabel="افزودن تأمین‌کننده"
      headerActions={<SupplierImportActions />}
      fields={supplierFields}
      editBasePath="/dashboard/suppliers"
      viewBasePath="/dashboard/suppliers"
      emptyMessage="تأمین‌کننده‌ای یافت نشد."
      filterBar={
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as SupplierStatus | "all")}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
          >
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      }
      filterRows={(rows) =>
        statusFilter === "all"
          ? rows
          : rows.filter((row) => (row as ReferenceSupplier).status === statusFilter)
      }
      renderStatus={(row) => <SupplierStatusBadge status={(row as ReferenceSupplier).status} />}
      isActionDisabled={(row) => (row as ReferenceSupplier).status === "pending_approval"}
      canEditRow={(row) =>
        canEditSupplierRecord(
          permissions,
          row as ReferenceSupplier,
          admin?.id ?? null
        )
      }
      canDeleteRow={() => canDelete}
      useList={useSuppliers}
      useMutations={useSupplierSectionMutations}
    />
  );
}

export function SupplierFormPage({ editId }: { editId?: number }) {
  const { data: row, isLoading } = useSupplier(editId ?? 0);
  const m = useSupplierMutations();
  return (
    <ReferencePageShell
      resourceKey="suppliers"
      title="افزودن تأمین‌کننده"
      description="یک تأمین‌کننده جدید بسازید"
      fields={supplierFields}
      createHref="/dashboard/suppliers"
      editId={editId}
      initialData={(row as ReferenceRow) ?? null}
      isLoading={isLoading}
      create={adapt(m.create)}
      update={adapt(m.update)}
    />
  );
}

export function UnitOfMeasureSection() {
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "products.settings.manage");
  return (
    <ReferenceSection
      title="واحدهای اندازه‌گیری"
      description="مدیریت واحدهای اندازه‌گیری"
      fields={unitOfMeasureFields}
      editBasePath="/dashboard/products/settings/uom"
      resourceKey="unit-of-measures"
      emptyMessage="واحدی یافت نشد."
      canCreate={canManage}
      canEditRow={() => canManage}
      canDeleteRow={() => canManage}
      useList={useUnitOfMeasures}
      useMutations={useUnitOfMeasureSectionMutations}
    />
  );
}