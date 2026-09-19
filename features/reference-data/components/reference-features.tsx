"use client";

import { ReferenceSection } from "./reference-section";
import { ReferencePageShell } from "./reference-page-shell";
import type { ReferenceField } from "./reference-form";
import type { ReferenceRow } from "../types";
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

const supplierFields: ReferenceField[] = [
  { name: "name", label: "نام تأمین‌کننده", placeholder: "نام شرکت یا فرد" },
  { name: "legal_name", label: "نام حقوقی", dir: "ltr", type: "email", placeholder: "name@example.com", optional: true },
  { name: "phone", label: "تلفن", dir: "ltr", placeholder: "۰۹۱۲...", optional: true },
];

const unitOfMeasureFields: ReferenceField[] = [
  { name: "name", label: "نام واحد", placeholder: "مثلاً: عدد، بسته، متر" },
  { name: "symbol", label: "نماد واحد", dir: "ltr", placeholder: "pcs", optional: true },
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
  return { delete: m.remove, create: adapt(m.create) };
}

function useProductTagSectionMutations() {
  const m = useProductTagMutations();
  return { delete: m.remove, create: adapt(m.create), update: adapt(m.update) };
}

function useBundleTagSectionMutations() {
  const m = useBundleTagMutations();
  return { delete: m.remove, create: adapt(m.create) };
}

function useProductBadgeSectionMutations() {
  const m = useProductBadgeMutations();
  return { delete: m.remove, create: adapt(m.create) };
}

function useBundleBadgeSectionMutations() {
  const m = useBundleBadgeMutations();
  return { delete: m.remove, create: adapt(m.create) };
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
      createOnly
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
      createOnly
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
      createOnly
      resourceKey="bundle-badges"
      emptyMessage="نشان باندلی یافت نشد."
      useList={useBundleBadges}
      useMutations={useBundleBadgeSectionMutations}
    />
  );
}

export function SupplierSection() {
  return (
    <ReferenceSection
      title="تأمین‌کنندگان"
      description="مدیریت تأمین‌کنندگان محصولات"
      createHref="/dashboard/suppliers/create"
      createLabel="افزودن تأمین‌کننده"
      fields={supplierFields}
      editBasePath="/dashboard/suppliers"
      emptyMessage="تأمین‌کننده‌ای یافت نشد."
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
      createOnly
      resourceKey="unit-of-measures"
      emptyMessage="واحدی یافت نشد."
      useList={useUnitOfMeasures}
      useMutations={useUnitOfMeasureSectionMutations}
    />
  );
}