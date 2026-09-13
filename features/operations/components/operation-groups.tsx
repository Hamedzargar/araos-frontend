"use client";

import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Plus, Loader2 } from "lucide-react";
import Select from "react-select";
import { PageHeader } from "@/components/layout/page-header";
import {
  useOperationGroups,
  useOperations,
  useOperationMutations,
} from "../hooks/use-operations";
import { useProductCategories } from "@/features/product-categories/hooks/use-product-categories";
import { useProducts } from "@/features/products/hooks/use-products";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  operationGroupFormSchema,
  OperationGroupFormValues,
} from "../schemas/operation.schema";
import {
  ADJUSTMENT_TYPES,
  DEACTIVATE_BEHAVIORS,
  AdjustmentType,
  DeactivateBehavior,
  OperationGroup,
} from "../types";

const selectClasses = {
  control: () =>
    "text-sm !bg-white !border-gray-300 !rounded-md",
  menu: () => "!bg-white border !rounded-md z-30",
  option: ({ isFocused, isSelected }: { isFocused: boolean; isSelected: boolean }) =>
    isSelected
      ? "!bg-blue-600 !text-white"
      : isFocused
        ? "!bg-blue-50 !text-gray-900"
        : "!text-gray-900",
  input: () => "!text-white",
  singleValue: () => "!text-white",
  placeholder: () => "text-gray-400",
  multiValue: () => "!bg-blue-100 !rounded",
  multiValueLabel: () => "!text-blue-800 text-xs px-1",
  multiValueRemove: () => "hover:!bg-blue-200 !text-blue-800",
};

function CreateGroupForm({ onDone }: { onDone: () => void }) {
  const { createOperationGroup } = useOperationMutations();
  const form = useForm<OperationGroupFormValues>({
    resolver: zodResolver(operationGroupFormSchema),
    defaultValues: { name: "" },
  });

  return (
    <form
      onSubmit={form.handleSubmit((values) =>
        createOperationGroup.mutate(values, {
          onSuccess: () => {
            toast.success("گروه عملیات ایجاد شد");
            form.reset();
            onDone();
          },
          onError: () => toast.error("خطایی رخ داد. دوباره تلاش کنید."),
        })
      )}
      className="flex items-end gap-2"
    >
      <div className="flex-1">
        <label className="mb-1 block text-xs text-gray-600">نام گروه جدید</label>
        <input
          {...form.register("name")}
          placeholder="مثلاً: چاپ"
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={createOperationGroup.isPending}
        className="inline-flex items-center gap-1 rounded bg-main-600 px-3 py-2 text-xs font-medium text-white hover:bg-main-700 disabled:opacity-50"
      >
        {createOperationGroup.isPending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Plus className="h-3.5 w-3.5" />
        )}
        ایجاد
      </button>
    </form>
  );
}

function BulkPricePanel() {
  const { bulkUpdatePrice } = useOperationMutations();
  const { data: groups } = useOperationGroups();
  const { data: opsData } = useOperations({ per_page: 1000 });

  const [groupId, setGroupId] = useState<number | null>(null);
  const [operationIds, setOperationIds] = useState<number[]>([]);
  const [price, setPrice] = useState<string>("");
  const [adjustmentType, setAdjustmentType] = useState<AdjustmentType>("set");

  const operationOptions = useMemo(
    () =>
      (opsData?.data ?? [])
        .filter((o) => !groupId || o.operation_group_id === groupId)
        .map((o) => ({ value: o.id, label: o.name })),
    [opsData, groupId]
  );

  const handleSubmit = () => {
    if (!groupId) {
      toast.error("یک گروه انتخاب کنید");
      return;
    }
    bulkUpdatePrice.mutate(
      {
        operation_group_id: groupId,
        operation_ids: operationIds.length ? operationIds : undefined,
        price: Number(price),
        adjustment_type: adjustmentType,
      },
      {
        onSuccess: () => {
          toast.success("قیمت‌ها با موفقیت بروزرسانی شد");
          setPrice("");
          setOperationIds([]);
        },
        onError: () => toast.error("خطایی رخ داد. دوباره تلاش کنید."),
      }
    );
  };

  return (
    <div className="space-y-3 rounded-lg border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-900">به‌روزرسانی گروهی قیمت</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-gray-600">گروه عملیات</label>
          <Select
            instanceId="bulk-group"
            options={(groups ?? []).map((g) => ({ value: g.id, label: g.name }))}
            value={(groups ?? []).find((g) => g.id === groupId) ? { value: groupId!, label: (groups ?? []).find((g) => g.id === groupId)!.name } : null}
            onChange={(opt) => {
              setGroupId(opt?.value ?? null);
              setOperationIds([]);
            }}
            classNames={selectClasses}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-gray-600">
            عملیات (اختیاری — همه‌ی گروه)
          </label>
          <Select
            instanceId="bulk-operations"
            isMulti
            options={operationOptions}
            value={operationOptions.filter((o) => operationIds.includes(o.value))}
            onChange={(selected) => setOperationIds(selected ? selected.map((o) => o.value) : [])}
            classNames={selectClasses}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-gray-600">قیمت</label>
          <input
            type="number"
            step="0.01"
            dir="ltr"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-gray-600">نوع تغییر</label>
          <Select
            instanceId="bulk-adjustment"
            options={Object.entries(ADJUSTMENT_TYPES).map(([value, label]) => ({
              value: value as AdjustmentType,
              label,
            }))}
            value={{ value: adjustmentType, label: ADJUSTMENT_TYPES[adjustmentType] }}
            onChange={(opt) => setAdjustmentType((opt?.value as AdjustmentType) ?? "set")}
            classNames={selectClasses}
          />
        </div>
      </div>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={bulkUpdatePrice.isPending}
        className="rounded bg-main-600 px-4 py-2 text-xs font-medium text-white hover:bg-main-700 disabled:opacity-50"
      >
        {bulkUpdatePrice.isPending ? "در حال اعمال..." : "اعمال تغییر قیمت"}
      </button>
    </div>
  );
}

function DeactivateGroupPanel() {
  const { deactivateOperationGroup } = useOperationMutations();
  const { data: groups } = useOperationGroups();
  const { data: categoriesData } = useProductCategories({ per_page: 1000 });
  const { data: productsData } = useProducts({ per_page: 1000 });

  const [groupId, setGroupId] = useState<number | null>(null);
  const [behavior, setBehavior] = useState<DeactivateBehavior>("out_of_stock");
  const [categoryIds, setCategoryIds] = useState<number[]>([]);
  const [productIds, setProductIds] = useState<number[]>([]);

  const categoryOptions = useMemo(
    () => (categoriesData?.data ?? []).map((c) => ({ value: c.id, label: c.name })),
    [categoriesData]
  );
  const productOptions = useMemo(
    () => (productsData?.data ?? []).map((p) => ({ value: p.id, label: p.name })),
    [productsData]
  );

  const handleSubmit = () => {
    if (!groupId) {
      toast.error("یک گروه انتخاب کنید");
      return;
    }
    deactivateOperationGroup.mutate(
      {
        id: groupId,
        payload: {
          behavior,
          category_ids: categoryIds.length ? categoryIds : undefined,
          product_ids: productIds.length ? productIds : undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("گروه عملیات غیرفعال شد");
          setCategoryIds([]);
          setProductIds([]);
        },
        onError: () => toast.error("خطایی رخ داد. دوباره تلاش کنید."),
      }
    );
  };

  return (
    <div className="space-y-3 rounded-lg border border-red-200 p-4">
      <h3 className="text-sm font-semibold text-red-700">غیرفعال‌سازی گروه</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-gray-600">گروه</label>
          <Select
            instanceId="deactivate-group"
            options={(groups ?? []).map((g) => ({ value: g.id, label: g.name }))}
            value={(groups ?? []).find((g) => g.id === groupId) ? { value: groupId!, label: (groups ?? []).find((g) => g.id === groupId)!.name } : null}
            onChange={(opt) => setGroupId(opt?.value ?? null)}
            classNames={selectClasses}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-gray-600">رفتار</label>
          <Select
            instanceId="deactivate-behavior"
            options={Object.entries(DEACTIVATE_BEHAVIORS).map(([value, label]) => ({
              value: value as DeactivateBehavior,
              label,
            }))}
            value={{ value: behavior, label: DEACTIVATE_BEHAVIORS[behavior] }}
            onChange={(opt) => setBehavior((opt?.value as DeactivateBehavior) ?? "out_of_stock")}
            classNames={selectClasses}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-gray-600">دسته‌بندی‌ها (اختیاری)</label>
          <Select
            instanceId="deactivate-categories"
            isMulti
            options={categoryOptions}
            value={categoryOptions.filter((o) => categoryIds.includes(o.value))}
            onChange={(selected) => setCategoryIds(selected ? selected.map((o) => o.value) : [])}
            classNames={selectClasses}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-gray-600">محصولات (اختیاری)</label>
          <Select
            instanceId="deactivate-products"
            isMulti
            options={productOptions}
            value={productOptions.filter((o) => productIds.includes(o.value))}
            onChange={(selected) => setProductIds(selected ? selected.map((o) => o.value) : [])}
            classNames={selectClasses}
          />
        </div>
      </div>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={deactivateOperationGroup.isPending}
        className="rounded bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
      >
        {deactivateOperationGroup.isPending ? "در حال اعمال..." : "غیرفعال‌سازی گروه"}
      </button>
    </div>
  );
}

export function OperationGroupsPage() {
  const { data: groups, isLoading } = useOperationGroups();

  return (
    <div className="w-full space-y-6">
      <PageHeader title="گروه‌های عملیات" description="مدیریت گروه‌ها، قیمت‌گذاری گروهی و غیرفعال‌سازی" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <CreateGroupForm onDone={() => undefined} />

          <div className="rounded-lg border border-gray-200 p-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-900">گروه‌های موجود</h3>
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin text-main-500" />
            ) : !groups?.length ? (
              <p className="text-sm text-gray-500">گروهی ثبت نشده است.</p>
            ) : (
              <ul className="space-y-2">
                {groups.map((g: OperationGroup) => (
                  <li
                    key={g.id}
                    className="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 text-sm"
                  >
                    <span className="font-medium text-gray-900">{g.name}</span>
                    <span className="text-xs text-gray-500">{g.operations?.length ?? 0} عملیات</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <BulkPricePanel />
          <DeactivateGroupPanel />
        </div>
      </div>
    </div>
  );
}