"use client";

import { useState } from "react";
import { ReferenceSection } from "./reference-section";
import { ReferencePageShell } from "./reference-page-shell";
import type { ReferenceField } from "./reference-form";
import type { ReferenceRow } from "../types";
import { Supplier as ReferenceSupplier } from "../types";
import { SupplierStatusBadge } from "@/features/suppliers/components/supplier-status-badge";
import type { SupplierStatus } from "@/features/suppliers/types/supplier.types";
import {
  useBrands,
  useBrandMutations,
  useSuppliers,
  useSupplier,
  useSupplierMutations,
  useProductTags,
  useProductTagMutations,
  useBundleTags,
  useBundleTagMutations,
  useProductBadges,
  useProductBadgeMutations,
  useBundleBadges,
  useBundleBadgeMutations,
  useUnitOfMeasures,
  useUnitOfMeasureMutations,
  useWorkAreas,
  useWorkAreaMutations,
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

const supplierFields: ReferenceField[] = [
  { name: "name", label: "نام تأمین‌کننده", placeholder: "نام شرکت یا فرد" },
  { name: "legal_name", label: "نام حقوقی", dir: "ltr", type: "email", placeholder: "name@example.com", optional: true },
  { name: "phone", label: "تلفن", dir: "ltr", placeholder: "۰۹۱۲...", optional: true },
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

function useProductTagSectionMutations() {
  const m = useProductTagMutations();
  return { delete: m.remove, create: adapt(m.create), update: adapt(m.update) };
}

function useBundleTagSectionMutations() {
  const m = useBundleTagMutations();
  return { delete: m.remove, create: adapt(m.create), update: adapt(m.update) };
}

function useProductBadgeSectionMutations() {
  const m = useProductBadgeMutations();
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

export function BrandSection() {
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
      useList={useBrands}
      useMutations={useBrandSectionMutations}
    />
  );
}

export function ProductTagSection() {
  return (
    <ReferenceSection
      title="برچسب محصول"
      description="مدیریت برچسب‌های محصول"
      fields={tagFields}
      editBasePath="/dashboard/products/settings/tags"
      resourceKey="product-tags"
      emptyMessage="برچسب محصولی یافت نشد."
      useList={useProductTags}
      useMutations={useProductTagSectionMutations}
    />
  );
}

export function BundleTagSection() {
  return (
    <ReferenceSection
      title="برچسب باندل"
      description="مدیریت برچسب‌های باندل"
      fields={tagFields}
      editBasePath="/dashboard/bundles/settings/tags"
      resourceKey="bundle-tags"
      emptyMessage="برچسب باندلی یافت نشد."
      useList={useBundleTags}
      useMutations={useBundleTagSectionMutations}
    />
  );
}

export function ProductBadgeSection() {
  return (
    <ReferenceSection
      title="نشان محصول"
      description="مدیریت نشان‌های محصول"
      fields={badgeFields}
      editBasePath="/dashboard/products/settings/badges"
      resourceKey="product-badges"
      emptyMessage="نشان محصولی یافت نشد."
      useList={useProductBadges}
      useMutations={useProductBadgeSectionMutations}
    />
  );
}

export function BundleBadgeSection() {
  return (
    <ReferenceSection
      title="نشان باندل"
      description="مدیریت نشان‌های باندل"
      fields={badgeFields}
      editBasePath="/dashboard/bundles/settings/badges"
      resourceKey="bundle-badges"
      emptyMessage="نشان باندلی یافت نشد."
      useList={useBundleBadges}
      useMutations={useBundleBadgeSectionMutations}
    />
  );
}

export function WorkAreaSection() {
  return (
    <ReferenceSection
      title="حوزه‌های کاری"
      description="مدیریت حوزه‌های کاری تأمین‌کنندگان"
      fields={workAreaFields}
      editBasePath="/dashboard/suppliers/settings/work-areas"
      resourceKey="work-areas"
      emptyMessage="حوزه کاری‌ای یافت نشد."
      useList={useWorkAreas}
      useMutations={useWorkAreaSectionMutations}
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
  return (
    <ReferenceSection
      title="تأمین‌کنندگان"
      description="مدیریت تأمین‌کنندگان محصولات"
      createHref="/dashboard/suppliers/create"
      createLabel="افزودن تأمین‌کننده"
      fields={supplierFields}
      editBasePath="/dashboard/suppliers"
      viewBasePath="/dashboard/suppliers"
      emptyMessage="تأمین‌کننده‌ای یافت نشد."
      filterBar={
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
      }
      filterRows={(rows) =>
        statusFilter === "all"
          ? rows
          : rows.filter((row) => (row as ReferenceSupplier).status === statusFilter)
      }
      renderStatus={(row) => <SupplierStatusBadge status={(row as ReferenceSupplier).status} />}
      isActionDisabled={(row) => (row as ReferenceSupplier).status === "pending_approval"}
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
  return (
    <ReferenceSection
      title="واحدهای اندازه‌گیری"
      description="مدیریت واحدهای اندازه‌گیری"
      fields={unitOfMeasureFields}
      editBasePath="/dashboard/products/settings/uom"
      resourceKey="unit-of-measures"
      emptyMessage="واحدی یافت نشد."
      useList={useUnitOfMeasures}
      useMutations={useUnitOfMeasureSectionMutations}
    />
  );
}