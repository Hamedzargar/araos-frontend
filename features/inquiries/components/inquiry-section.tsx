"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import Select from "react-select";
import { useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import {
  useInquiries,
} from "../hooks/use-inquiries";
import { InquiryTable } from "./inquiry-table";
import { ManualInquiryForm } from "./manual-inquiry-form";
import { useProducts } from "@/features/products/hooks/use-products";
import { useBundles } from "@/features/bundles/hooks/use-bundles";
import { useSuppliers } from "@/features/reference-data/hooks/use-reference-data";
import {
  InquiryStatus,
  INQUIRY_STATUS_LABELS,
} from "../types";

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
  const [isManual, setIsManual] = useState<boolean | undefined>(undefined);
  const [productId, setProductId] = useState<number | undefined>(undefined);
  const [bundleId, setBundleId] = useState<number | undefined>(undefined);
  const [supplierId, setSupplierId] = useState<number | undefined>(undefined);
  const [showManual, setShowManual] = useState(false);

  const {
    page,
    perPage,
    sortBy,
    sortDir,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
    resetToFirstPage,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data: inquiriesData, isLoading } = useInquiries({
    page,
    per_page: perPage,
    sort_by: sortBy as "id" | "created_at" | "status",
    sort_dir: sortDir,
    status,
    is_manual: isManual === undefined ? undefined : isManual ? 1 : 0,
    product_id: productId,
    bundle_id: bundleId,
    supplier_id: supplierId,
  });

  const { data: productsData } = useProducts({ per_page: 1000 });
  const { data: bundlesData } = useBundles({ per_page: 1000 });
  const { data: suppliersData } = useSuppliers({ per_page: 1000 });

  const statusOptions = useMemo(
    () =>
      Object.entries(INQUIRY_STATUS_LABELS).map(([value, label]) => ({
        value,
        label,
      })),
    []
  );
  const manualOptions = [
    { value: "true", label: "دستی" },
    { value: "false", label: "خودکار" },
  ];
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
      <PageHeader title="استعلام‌ها" description="مدیریت استعلام‌های قیمت از تأمین‌کنندگان">
        <button
          type="button"
          onClick={() => setShowManual((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
        >
          <Plus className="h-4 w-4" />
          استعلام دستی
        </button>
      </PageHeader>

      {showManual && (
        <ManualInquiryForm
          onDone={() => setShowManual(false)}
          productOptions={productOptions}
        />
      )}

      <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 lg:flex-row lg:flex-wrap lg:items-center">
        <div className="w-full lg:w-40">
          <Select
            instanceId="inquiry-status"
            isClearable
            placeholder="وضعیت"
            options={statusOptions}
            value={statusOptions.find((o) => o.value === status) ?? null}
            onChange={(opt) => {
              setStatus((opt?.value as InquiryStatus | undefined) ?? undefined);
              resetToFirstPage();
            }}
            classNames={selectClasses}
          />
        </div>
        <div className="w-full lg:w-40">
          <Select
            instanceId="inquiry-manual"
            isClearable
            placeholder="نوع"
            options={manualOptions}
            value={manualOptions.find((o) => o.value === String(isManual)) ?? null}
            onChange={(opt) => {
              setIsManual(opt ? opt.value === "true" : undefined);
              resetToFirstPage();
            }}
            classNames={selectClasses}
          />
        </div>
        <div className="w-full lg:w-52">{filterSelect("inquiry-product", "محصول", productOptions, productId, setProductId)}</div>
        <div className="w-full lg:w-52">{filterSelect("inquiry-bundle", "باندل", bundleOptions, bundleId, setBundleId)}</div>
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