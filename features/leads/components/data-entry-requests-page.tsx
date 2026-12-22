"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import {
  can,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useSalePriceProducts } from "@/features/price-inquiries/hooks/use-price-inquiries";
import { DATA_ENTRY_STATUSES, enumLabel } from "@/lib/enums";
import {
  useDataEntryRequestMutations,
  useDataEntryRequests,
} from "../hooks/use-leads";
import type { DataEntryRequest } from "../types";

const STATUS_TONES: Record<string, "gray" | "blue" | "green" | "red" | "amber"> = {
  pending: "amber",
  in_progress: "blue",
  done: "green",
  cancelled: "red",
};

export function DataEntryRequestsPage() {
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "data-entry-requests.manage");
  const { page, perPage, searchQuery, searchTerm, setSearchTerm } =
    useDataTableParams({ defaultSortBy: "id" });
  const [status, setStatus] = useState<string>("");
  const { data, isLoading } = useDataEntryRequests({
    page,
    per_page: perPage,
    search: searchQuery,
    status: status || undefined,
  });
  const { assignDataEntryRequest, cancelDataEntryRequest } =
    useDataEntryRequestMutations();
  const { data: productsData } = useSalePriceProducts(
    { per_page: 100 },
    canManage
  );

  const [assignTarget, setAssignTarget] = useState<DataEntryRequest | null>(null);
  const [productId, setProductId] = useState<number | null>(null);

  const productOptions = (productsData?.data ?? []).map((p) => ({
    value: p.id,
    label: p.name,
  }));

  const rows = data?.data ?? [];
  const meta = data?.meta;

  const submitAssign = () => {
    if (!canManage) {
      toast.error("شما مجاز به انجام این عملیات نیستید");
      return;
    }
    if (!assignTarget || !productId) {
      toast.error("انتخاب محصول الزامی است");
      return;
    }
    assignDataEntryRequest.mutate(
      { id: assignTarget.id, productId },
      {
        onSuccess: () => {
          toast.success("محصول به درخواست متصل شد");
          setAssignTarget(null);
          setProductId(null);
        },
        onError: () => toast.error("خطا در اتصال محصول"),
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="درخواست‌های ورود اطلاعات"
        description="مدیریت درخواست‌های ورود اطلاعات محصولات سفارشی"
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="کل" value={meta?.total ?? 0} />
        <StatCard
          label="در انتظار"
          value={rows.filter((r) => r.status === "pending").length}
          tone="amber"
        />
        <StatCard
          label="در حال انجام"
          value={rows.filter((r) => r.status === "in_progress").length}
          tone="blue"
        />
        <StatCard
          label="انجام شده"
          value={rows.filter((r) => r.status === "done").length}
          tone="green"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <DataTableSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="جست‌وجوی درخواست‌ها..."
          />
        </div>
        <Select
          instanceId="data-entry-status"
          isClearable
          placeholder="همه وضعیت‌ها"
          options={[...DATA_ENTRY_STATUSES]}
          value={DATA_ENTRY_STATUSES.find((o) => o.value === status) ?? null}
          onChange={(opt) => setStatus(opt?.value ?? "")}
        />
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : rows.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          درخواستی یافت نشد.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((request) => (
            <div
              key={request.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 p-4"
            >
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {request.name}
                </p>
                <p className="text-xs text-gray-500">
                  تعداد: {request.quantity}
                  {request.product?.name
                    ? ` · محصول: ${request.product.name}`
                    : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={STATUS_TONES[request.status] ?? "gray"}>
                  {enumLabel(DATA_ENTRY_STATUSES, request.status)}
                </Badge>
                {canManage &&
                  request.status !== "done" &&
                  request.status !== "cancelled" && (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setAssignTarget(request);
                          setProductId(request.product?.id ?? null);
                        }}
                      >
                        اتصال محصول
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="border border-red-200 text-red-600"
                        onClick={() =>
                          cancelDataEntryRequest.mutate(request.id, {
                            onSuccess: () => toast.success("درخواست لغو شد"),
                            onError: () => toast.error("خطا در لغو درخواست"),
                          })
                        }
                        disabled={cancelDataEntryRequest.isPending}
                      >
                        لغو
                      </Button>
                    </>
                  )}
              </div>
            </div>
          ))}
        </div>
      )}

      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>
            صفحه {meta.current_page} از {meta.last_page}
          </span>
        </div>
      )}

      {canManage && (
        <Modal
          open={!!assignTarget}
          onClose={() => setAssignTarget(null)}
          title="اتصال محصول به درخواست"
          description={assignTarget?.name}
        >
          <div className="space-y-4">
            <FormField label="محصول *">
              <Select
                instanceId="data-entry-product"
                isClearable
                placeholder="انتخاب محصول..."
                options={productOptions}
                value={productOptions.find((o) => o.value === productId) ?? null}
                onChange={(opt) => setProductId(opt?.value ?? null)}
              />
            </FormField>
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={() => setAssignTarget(null)}>
                انصراف
              </Button>
              <Button
                variant="primary"
                onClick={submitAssign}
                disabled={assignDataEntryRequest.isPending}
              >
                اتصال
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
