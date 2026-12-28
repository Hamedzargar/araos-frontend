"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { toEnglishDigits } from "@/lib/utils";
import { ReferenceSection } from "./reference-section";
import { ReferencePageShell } from "./reference-page-shell";
import type { ReferenceField } from "./reference-form";
import type { ReferenceRow } from "../types";
import { Supplier as ReferenceSupplier } from "../types";
import { SupplierStatusBadge } from "@/features/suppliers/components/supplier-status-badge";
import { SupplierImportActions } from "@/features/suppliers/components/supplier-import-actions";
import { useSupplierStats } from "@/features/suppliers/hooks/use-suppliers";
import type { SupplierStatus } from "@/features/suppliers/types/supplier.types";
import { useAdminPicker } from "@/features/users/hooks/use-users";
import { adminPickerLabel } from "@/features/users/lib/admin-label";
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
  { name: "supplier_sepidar_code", label: "کد سپیدار", dir: "ltr", optional: true },
  { name: "contact_mobile", label: "تلفن همراه", dir: "ltr", placeholder: "۰۹۱۲...", optional: true, maxLength: 11, inputMode: "numeric", digitsOnly: true },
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
      description="مدیریت برندهای کالاها"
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
      title="برچسب محصول"
      description="مدیریت برچسب‌های محصول"
      fields={tagFields}
      editBasePath="/dashboard/bundles/settings/tags"
      resourceKey="bundle-tags"
      emptyMessage="برچسب محصولی یافت نشد."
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
      title="نشان محصول"
      description="مدیریت نشان‌های محصول"
      fields={badgeFields}
      editBasePath="/dashboard/bundles/settings/badges"
      resourceKey="bundle-badges"
      emptyMessage="نشان محصولی یافت نشد."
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

export function SupplierSection() {
  const [statusFilter, setStatusFilter] = useState<SupplierStatus | "all">("all");
  const [typeFilter, setTypeFilter] = useState<"" | "internal" | "commercial">("");
  const [isActiveFilter, setIsActiveFilter] = useState<"all" | "active" | "inactive">("all");
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [workAreaId, setWorkAreaId] = useState<number | undefined>();
  const [assignedAdminId, setAssignedAdminId] = useState<number | null>(null);
  const [sepidarCode, setSepidarCode] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [mobileFilter, setMobileFilter] = useState("");
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const canDelete = canManageSupply(permissions);

  const { data: categoriesData } = useSupplierCategories();
  const { data: workAreasData } = useWorkAreas({ per_page: 1000 });
  const { data: adminsData } = useAdminPicker({ per_page: 100 });
  // sady: آمار تعداد تأمین‌کنندگان برای کارت‌های وضعیت
  const { data: supplierStats } = useSupplierStats();

  const categoryOptions = (categoriesData?.data ?? []).map((category) => ({
    value: category.id,
    label: category.name,
  }));
  const workAreaOptions = (workAreasData?.data ?? []).map((area) => ({
    value: area.id,
    label: area.name,
  }));
  const adminOptions = (adminsData?.data ?? []).map((adminItem) => ({
    value: adminItem.id,
    label: adminPickerLabel(adminItem),
  }));

  const extraParams = {
    ...(statusFilter !== "all" ? { status: statusFilter } : {}),
    ...(typeFilter ? { type: typeFilter } : {}),
    ...(isActiveFilter !== "all"
      ? { is_active: isActiveFilter === "active" }
      : {}),
    ...(categoryId ? { category_id: categoryId } : {}),
    ...(workAreaId ? { work_area_id: workAreaId } : {}),
    ...(assignedAdminId ? { assigned_admin_id: assignedAdminId } : {}),
    ...(sepidarCode.trim()
      ? { supplier_sepidar_code: sepidarCode.trim() }
      : {}),
    ...(nameFilter.trim() ? { name: nameFilter.trim() } : {}),
    ...(mobileFilter.trim() ? { mobile: mobileFilter.trim() } : {}),
  };

  // sady: کارت‌های وضعیت (کلیک روی هر کارت فیلتر وضعیت را تغییر می‌دهد)
  const statusCards = (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="کل"
        value={supplierStats?.total ?? 0}
        tone="blue"
        onClick={() => setStatusFilter("all")}
        active={statusFilter === "all"}
      />
      <StatCard
        label="در انتظار تأیید"
        value={supplierStats?.pending_approval ?? 0}
        tone="amber"
        onClick={() => setStatusFilter("pending_approval")}
        active={statusFilter === "pending_approval"}
      />
      <StatCard
        label="تأیید شده"
        value={supplierStats?.approved ?? 0}
        tone="green"
        onClick={() => setStatusFilter("approved")}
        active={statusFilter === "approved"}
      />
      <StatCard
        label="رد شده"
        value={supplierStats?.rejected ?? 0}
        tone="red"
        onClick={() => setStatusFilter("rejected")}
        active={statusFilter === "rejected"}
      />
    </div>
  );

  const filterPanel = (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {/* sady: کد سپیدار فقط رقم؛ ارقام فارسی/عربی هم به لاتین تبدیل می‌شوند */}
      <Input
        placeholder="کد سپیدار (مثلاً 1001)"
        inputMode="numeric"
        value={sepidarCode}
        onChange={(e) =>
          setSepidarCode(toEnglishDigits(e.target.value).replace(/\D/g, ""))
        }
      />
      <Input
        placeholder="نام تأمین‌کننده"
        value={nameFilter}
        onChange={(e) => setNameFilter(e.target.value)}
      />
      {/* sady: شماره تماس فقط رقم؛ ارقام فارسی/عربی هم به لاتین تبدیل می‌شوند */}
      <Input
        placeholder="شماره تماس (مثلاً 0912...)"
        inputMode="numeric"
        maxLength={11}
        value={mobileFilter}
        onChange={(e) =>
          setMobileFilter(
            toEnglishDigits(e.target.value).replace(/\D/g, "").slice(0, 11)
          )
        }
      />
      <Select
        instanceId="supplier-filter-type"
        isClearable
        placeholder="نوع"
        options={[
          { value: "internal", label: "داخلی" },
          { value: "commercial", label: "بازرگانی" },
        ]}
        value={
          typeFilter
            ? {
                value: typeFilter,
                label: typeFilter === "internal" ? "داخلی" : "بازرگانی",
              }
            : null
        }
        onChange={(option) =>
          setTypeFilter((option?.value as "" | "internal" | "commercial") ?? "")
        }
      />
      <Select
        instanceId="supplier-filter-active"
        isClearable
        placeholder="وضعیت فعالیت"
        options={[
          { value: "active", label: "فعال" },
          { value: "inactive", label: "غیرفعال" },
        ]}
        value={
          isActiveFilter !== "all"
            ? {
                value: isActiveFilter,
                label: isActiveFilter === "active" ? "فعال" : "غیرفعال",
              }
            : null
        }
        onChange={(option) =>
          setIsActiveFilter(
            (option?.value as "active" | "inactive" | undefined) ?? "all"
          )
        }
      />
      <Select
        instanceId="supplier-filter-category"
        isClearable
        placeholder="دسته‌بندی"
        options={categoryOptions}
        value={
          categoryOptions.find((option) => option.value === categoryId) ?? null
        }
        onChange={(option) =>
          setCategoryId(option ? Number(option.value) : undefined)
        }
      />
      <Select
        instanceId="supplier-filter-work-area"
        isClearable
        placeholder="حوزه کاری"
        options={workAreaOptions}
        value={
          workAreaOptions.find((option) => option.value === workAreaId) ?? null
        }
        onChange={(option) =>
          setWorkAreaId(option ? Number(option.value) : undefined)
        }
      />
      <Select
        instanceId="supplier-filter-admin"
        isClearable
        placeholder="کارپرداز"
        options={adminOptions}
        value={
          adminOptions.find((option) => option.value === assignedAdminId) ?? null
        }
        onChange={(option) =>
          setAssignedAdminId(option ? Number(option.value) : null)
        }
      />
    </div>
  );

  return (
    <ReferenceSection
      title="تأمین‌کنندگان"
      description="مدیریت تأمین‌کنندگان کالاها"
      createHref="/dashboard/suppliers/create"
      createLabel="افزودن تأمین‌کننده"
      headerActions={<SupplierImportActions />}
      fields={supplierFields}
      editBasePath="/dashboard/suppliers"
      viewBasePath="/dashboard/suppliers"
      emptyMessage="تأمین‌کننده‌ای یافت نشد."
      summary={statusCards}
      hideId
      filterPanel={filterPanel}
      extraParams={Object.keys(extraParams).length > 0 ? extraParams : undefined}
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