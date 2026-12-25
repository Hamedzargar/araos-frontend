// features/finance/components/finance-cancellation-requests-page.tsx
"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { FilterPills } from "@/components/ui/filter-pills";
import { FormField } from "@/components/ui/form-field";
import { InfoRow } from "@/components/ui/info-row";
import { InfoTile } from "@/components/ui/info-tile";
import { PriceInput } from "@/components/ui/price-input";
import { SectionCard } from "@/components/ui/section-card";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import type { PaginationMeta } from "@/features/data-table/types";
import { formatPrice, getApiErrorMessage, sanitizeEmail } from "@/lib/utils";
import {
  canManageFinanceCancellationRequests,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useCancellationRequestDetail,
  useCancellationRequestMutations,
  useCancellationRequests,
} from "../hooks/use-finance-pre-invoices";
import type { CancellationRequest } from "../types";

const BREADCRUMBS = [
  { label: "داشبورد", href: "/dashboard" },
  { label: "واحد مالی" },
  { label: "درخواست‌های لغو" },
];

type RequestFilter = "pending" | "done" | "all";

const FILTERS: readonly { value: RequestFilter; label: string }[] = [
  { value: "pending", label: "در انتظار" },
  { value: "done", label: "انجام شده" },
  { value: "all", label: "همه" },
];

const STATUS_TONES: Record<
  CancellationRequest["status"],
  "amber" | "green" | "red"
> = {
  pending: "amber",
  approved: "green",
  rejected: "red",
};

const STATUS_LABELS: Record<CancellationRequest["status"], string> = {
  pending: "در انتظار تایید مالی",
  approved: "تایید شده",
  rejected: "رد شده",
};

function money(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

export function FinanceCancellationRequestsPage() {
  const [filter, setFilter] = useState<RequestFilter>("pending");
  const {
    page,
    perPage,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    handlePaginationChange,
    resetToFirstPage,
  } = useDataTableParams({ defaultPageSize: 20 });
  const { data, isLoading } = useCancellationRequests({
    status: filter === "all" ? undefined : filter,
    search: searchQuery,
    page,
    per_page: perPage,
  });
  const { approve, reject } = useCancellationRequestMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageFinanceCancellationRequests(permissions);
  const { data: reasons = [] } = useRejectionReasons("pre_invoice");
  const [detailTargetId, setDetailTargetId] = useState<number | null>(null);
  const [rejectTarget, setRejectTarget] =
    useState<CancellationRequest | null>(null);
  const [penalty, setPenalty] = useState("");

  const { data: detail, isLoading: detailLoading } =
    useCancellationRequestDetail(detailTargetId);

  const requests = data?.data ?? [];
  const meta = data?.meta as PaginationMeta | undefined;
  const lastPage = meta?.last_page ?? 1;

  const openDetail = (request: CancellationRequest) => {
    setDetailTargetId(request.id);
    setPenalty("");
  };

  const refundAmount = detail
    ? Math.max(0, detail.refund_preview.paid_amount - Number(penalty || 0))
    : 0;

  const handleApprove = () => {
    if (detailTargetId == null) return;
    const value = Number(penalty);
    if (!penalty.trim() || Number.isNaN(value) || value < 0) {
      toast.error("جریمه لغو را وارد کنید (عدد بزرگ‌تر یا مساوی صفر).");
      return;
    }
    approve.mutate(
      {
        requestId: detailTargetId,
        payload: { cancellation_penalty: value },
      },
      {
        onSuccess: () => {
          toast.success("درخواست لغو تایید شد.");
          setDetailTargetId(null);
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "تایید لغو ناموفق بود.")),
      }
    );
  };

  const handleReject = (reasonId: number, notes: string) => {
    if (!rejectTarget) return;
    reject.mutate(
      {
        requestId: rejectTarget.id,
        payload: {
          rejection_reason_id: reasonId,
          rejection_notes: notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("درخواست لغو رد شد.");
          setRejectTarget(null);
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "رد درخواست لغو ناموفق بود.")),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
        <Breadcrumbs items={BREADCRUMBS} />
        <div className="mt-4 flex flex-col gap-2">
          <h1 className="text-right text-xl font-bold text-gray-900">
            درخواست‌های لغو سفارش
          </h1>
          <p className="text-right text-xs text-gray-500">
            درخواست‌های لغوی که در انتظار تصمیم واحد مالی هستند.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterPills
          options={FILTERS}
          value={filter}
          onChange={(value) => {
            setFilter(value);
            resetToFirstPage();
          }}
        />
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جستجوی مشتری، شماره سفارش یا شناسه درخواست..."
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200">
        {isLoading ? (
          <div className="flex h-40 items-center justify-center bg-white">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : requests.length === 0 ? (
          <p className="bg-white py-16 text-center text-sm text-gray-400">
            {filter === "pending"
              ? "درخواست لغوی در انتظار بررسی وجود ندارد."
              : "درخواست لغوی یافت نشد."}
          </p>
        ) : (
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    شناسه
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    سفارش
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    مشتری
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    مبلغ سفارش
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    تاریخ درخواست
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    وضعیت
                  </th>
                  <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody>
                {requests.map((request) => (
                  <tr
                    key={request.id}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td className="p-4 text-gray-600">{request.id}</td>
                    <td className="p-4 font-mono text-gray-800" dir="ltr">
                      {request.invoice?.pre_invoice_code ??
                        request.invoice_id}
                    </td>
                    <td className="p-4 text-gray-800">
                      {request.invoice?.customer?.legal_name ?? "—"}
                    </td>
                    <td className="p-4 text-gray-600">
                      {formatPrice(request.invoice?.total ?? 0)} ریال
                    </td>
                    <td className="p-4 text-gray-600">
                      {request.created_at ?? "—"}
                    </td>
                    <td className="p-4">
                      <Badge tone={STATUS_TONES[request.status]}>
                        {request.status_label ?? STATUS_LABELS[request.status]}
                      </Badge>
                    </td>
                    <td className="p-4">
                      {canManage && request.status === "pending" ? (
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={reject.isPending}
                            onClick={() => setRejectTarget(request)}
                          >
                            رد
                          </Button>
                          <Button
                            variant="default"
                            size="sm"
                            disabled={approve.isPending}
                            onClick={() => openDetail(request)}
                          >
                            تایید لغو
                          </Button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {lastPage > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 bg-[#f1f3f5] p-3">
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                disabled={page <= 1}
                onClick={() =>
                  handlePaginationChange({
                    ...pagination,
                    pageIndex: pagination.pageIndex - 1,
                  })
                }
              >
                ‹
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                disabled={page >= lastPage}
                onClick={() =>
                  handlePaginationChange({
                    ...pagination,
                    pageIndex: pagination.pageIndex + 1,
                  })
                }
              >
                ›
              </Button>
            </div>
            <span className="text-xs text-gray-600">
              نمایش {meta?.from ?? 0} از {meta?.total ?? 0} مورد
            </span>
          </div>
        )}
      </div>

      <Drawer
        open={detailTargetId != null}
        onClose={() => setDetailTargetId(null)}
        title="تایید لغو سفارش"
        size="lg"
        side="end"
        footer={
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              className="border border-zinc-900 bg-white text-zinc-900"
              onClick={() => setDetailTargetId(null)}
            >
              انصراف
            </Button>
            {canManage && detail?.status === "pending" && (
              <Button
                variant="default"
                onClick={handleApprove}
                disabled={approve.isPending || !detail}
              >
                {approve.isPending ? "در حال ثبت..." : "تایید و لغو سفارش"}
              </Button>
            )}
          </div>
        }
      >
        {detailLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : detail ? (
          <div className="flex flex-col gap-4">
            <SectionCard title="سفارش" headerStyle="bar">
              <div className="grid grid-cols-2 gap-3">
                <InfoTile
                  label="مبلغ سفارش"
                  value={money(detail.invoice.total)}
                />
                <InfoTile label="تعداد" value={detail.invoice.quantity} />
                <InfoTile
                  label="تخفیف"
                  value={money(detail.invoice.coupon_amount)}
                />
                <InfoTile
                  label="اعتبار"
                  value={money(detail.invoice.credit_amount)}
                />
                <InfoTile
                  label="پرداخت شده"
                  value={money(detail.invoice.paid_amount)}
                />
              </div>
            </SectionCard>

            <SectionCard title="سفارش‌های تامین" headerStyle="bar">
              <div className="grid grid-cols-2 gap-3">
                <InfoTile label="کل" value={detail.supply_orders.total} />
                <InfoTile
                  label="در حال انجام"
                  value={detail.supply_orders.in_progress}
                />
              </div>
            </SectionCard>

            <SectionCard title="درخواست لغو" headerStyle="bar">
              <InfoRow
                label="دلیل"
                value={detail.rejection_reason_title}
              />
              <InfoRow label="توضیحات" value={detail.rejection_notes} />
              <InfoRow
                label="درخواست‌دهنده"
                value={detail.requested_by?.name}
              />
              <InfoRow label="تاریخ درخواست" value={detail.created_at} />
            </SectionCard>

            <SectionCard title="مشتری" headerStyle="bar">
              <InfoRow label="نام" value={detail.customer.legal_name} />
              <InfoRow
                label="رابط"
                value={detail.customer.contact?.full_name}
              />
              <InfoRow
                label="تلفن"
                value={detail.customer.contact?.phone}
              />
              <InfoRow
                label="ایمیل"
                value={sanitizeEmail(detail.customer.contact?.email)}
              />
            </SectionCard>

            <SectionCard title="بازگشت وجه" headerStyle="bar">
              <p className="mb-3 text-xs text-gray-600">
                {detail.refund_preview.message}
              </p>
              <div className="grid grid-cols-2 gap-3">
                <InfoTile
                  label="پرداخت شده"
                  value={money(detail.refund_preview.paid_amount)}
                />
                <InfoTile
                  label="حداکثر بازگشت"
                  value={money(detail.refund_preview.refund_amount)}
                />
              </div>
              <div className="mt-3">
                <FormField label="جریمه لغو *">
                  <PriceInput
                    value={penalty}
                    onValueChange={setPenalty}
                    placeholder="مبلغ جریمه"
                  />
                </FormField>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-lg bg-gray-50 p-3 text-sm">
                <span className="text-gray-600">
                  مبلغ بازگشتی به کیف پول
                </span>
                <span className="font-bold text-gray-900">
                  {money(refundAmount)}
                </span>
              </div>
            </SectionCard>
          </div>
        ) : null}
      </Drawer>

      <RejectionModal
        open={rejectTarget != null}
        onClose={() => setRejectTarget(null)}
        reasons={reasons}
        onSubmit={handleReject}
        isLoading={reject.isPending}
        title="رد درخواست لغو"
      />
    </div>
  );
}
