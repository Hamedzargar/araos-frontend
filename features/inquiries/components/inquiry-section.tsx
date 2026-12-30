"use client";

import { useMemo, useState } from "react";
import Select from "react-select";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { useInquiries, useInquiryStats } from "../hooks/use-inquiries";
import { InquiryTable } from "./inquiry-table";
import { useProducts } from "@/features/products/hooks/use-products";
import { useBundles } from "@/features/bundles/hooks/use-bundles";
import { useSuppliers } from "@/features/reference-data/hooks/use-reference-data";
import { InquiryStatus, INQUIRY_STATUS_LABELS } from "../types";

const selectClasses = {
  control: () =>
    "text-sm !bg-white !border-gray-300 !rounded-lg",
  menu: () => "!bg-white border !rounded-md z-20",
  option: ({ isFocused, isSelected }: { isFocused: boolean; isSelected: boolean }) =>
    isSelected
      ? "!bg-blue-600 !text-white"
      : isFocused
        ? "!bg-blue-50 !text-gray-900"
        : "!text-gray-900",
  singleValue: () => "!text-gray-900",
  placeholder: () => "text-gray-400",
};

export function InquirySection() {
  const [status, setStatus] = useState<InquiryStatus | undefined>(undefined);
  const [productId, setProductId] = useState<number | undefined>(undefined);
  const [bundleId, setBundleId] = useState<number | undefined>(undefined);
  const [supplierId, setSupplierId] = useState<number | undefined>(undefined);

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
    resetToFirstPage,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data: inquiriesData, isLoading } = useInquiries({
    page,
    per_page: perPage,
    search: searchQuery,
    sort_by: sortBy as "id" | "created_at" | "status",
    sort_dir: sortDir,
    status,
    product_id: productId,
    bundle_id: bundleId,
    supplier_id: supplierId,
  });

  // sady: آمار وضعیت‌ها برای کارت‌های بالای صفحه
  const { data: stats } = useInquiryStats();

  const { data: productsData } = useProducts({ per_page: 1000 });
  const { data: bundlesData } = useBundles({ per_page: 1000 });
  const { data: suppliersData } = useSuppliers({ per_page: 1000 });

  // sady: با تغییر فیلتر وضعیت صفحه به اول برمی‌گردد
  const handleStatusChange = (next: InquiryStatus | undefined) => {
    setStatus(next);
    resetToFirstPage();
  };

  const productOptions = useMemo(
    () => (productsData?.data ?? []).map((p) => ({ value: p.id, label: p.name })),
    [productsData]
  );
  const bundleOptions = useMemo(
    () => (bundlesData?.data ?? []).map((b) => ({ value: b.id, label: b.name })),
    [bundlesData]
  );
  const supplierOptions = useMemo(
    () => (suppliersData?.data ?? []).map((s) => ({ value: s.id, label: s.name })),
    [suppliersData]
  );

  const filterSelect = (
    instanceId: string,
    placeholder: string,
    options: { value: number; label: string }[],
    value: number | undefined,
    onChange: (v: number | undefined) => void
  ) => (
    <Select
      instanceId={instanceId}
      isClearable
      placeholder={placeholder}
      noOptionsMessage={() => "نتیجه‌ای یافت نشد"}
      options={options}
      value={options.find((o) => o.value === value) ?? null}
      onChange={(opt) => {
        onChange(opt?.value);
        resetToFirstPage();
      }}
      classNames={selectClasses}
    />
  );

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="قیمت‌گذاری خرید"
        description="مدیریت قیمت‌گذاری خرید از تأمین‌کنندگان"
      />

      <DataTableSearch
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="جست‌وجوی درخواست‌ها..."
      />

      {/* sady: کارت‌های وضعیت درخواست‌ها — کلیک روی هر کارت فیلتر وضعیت را تغییر می‌دهد */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard
          label="کل"
          value={stats?.total ?? 0}
          onClick={() => handleStatusChange(undefined)}
          active={status === undefined}
        />
        <StatCard
          label={INQUIRY_STATUS_LABELS.supplier_assignment}
          value={stats?.supplier_assignment ?? 0}
          tone="sky"
          onClick={() => handleStatusChange("supplier_assignment")}
          active={status === "supplier_assignment"}
        />
        <StatCard
          label={INQUIRY_STATUS_LABELS.pricing}
          value={stats?.pricing ?? 0}
          tone="blue"
          onClick={() => handleStatusChange("pricing")}
          active={status === "pricing"}
        />
        <StatCard
          label={INQUIRY_STATUS_LABELS.pending}
          value={stats?.pending ?? 0}
          tone="amber"
          onClick={() => handleStatusChange("pending")}
          active={status === "pending"}
        />
        <StatCard
          label={INQUIRY_STATUS_LABELS.review}
          value={stats?.review ?? 0}
          tone="purple"
          onClick={() => handleStatusChange("review")}
          active={status === "review"}
        />
        <StatCard
          label={INQUIRY_STATUS_LABELS.approved}
          value={stats?.approved ?? 0}
          tone="green"
          onClick={() => handleStatusChange("approved")}
          active={status === "approved"}
        />
        <StatCard
          label={INQUIRY_STATUS_LABELS.rejected}
          value={stats?.rejected ?? 0}
          tone="orange"
          onClick={() => handleStatusChange("rejected")}
          active={status === "rejected"}
        />
        <StatCard
          label={INQUIRY_STATUS_LABELS.cancelled}
          value={stats?.cancelled ?? 0}
          tone="red"
          onClick={() => handleStatusChange("cancelled")}
          active={status === "cancelled"}
        />
        <StatCard
          label={INQUIRY_STATUS_LABELS.expired}
          value={stats?.expired ?? 0}
          tone="gray"
          onClick={() => handleStatusChange("expired")}
          active={status === "expired"}
        />
      </div>

      <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 lg:flex-row lg:flex-wrap lg:items-center">
        <div className="w-full lg:w-52">{filterSelect("inquiry-product", "کالا", productOptions, productId, setProductId)}</div>
        <div className="w-full lg:w-52">{filterSelect("inquiry-bundle", "محصول", bundleOptions, bundleId, setBundleId)}</div>
        <div className="w-full lg:w-52">{filterSelect("inquiry-supplier", "تأمین‌کننده", supplierOptions, supplierId, setSupplierId)}</div>
      </div>

      <InquiryTable
        data={inquiriesData?.data ?? []}
        totalRecords={inquiriesData?.meta?.total ?? 0}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        isLoading={isLoading}
      />
    </div>
  );
}