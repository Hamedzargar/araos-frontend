// features/finance/components/finance-cancellation-requests-page.tsx
"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { PriceInput } from "@/components/ui/price-input";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import {
  useCancellationRequestMutations,
  useCancellationRequests,
} from "../hooks/use-finance-pre-invoices";
import type { CancellationRequest } from "../types";

const BREADCRUMBS = [
  { label: "داشبورد", href: "/dashboard" },
  { label: "واحد مالی" },
  { label: "درخواست‌های لغو" },
];

export function FinanceCancellationRequestsPage() {
  const { data, isLoading } = useCancellationRequests({
    status: "pending",
    per_page: 100,
  });
  const { approve, reject } = useCancellationRequestMutations();
  const { data: reasons = [] } = useRejectionReasons("pre_invoice");
  const [approveTarget, setApproveTarget] =
    useState<CancellationRequest | null>(null);
  const [rejectTarget, setRejectTarget] =
    useState<CancellationRequest | null>(null);
  const [penalty, setPenalty] = useState("");

  const requests = data?.data ?? [];

  const openApprove = (request: CancellationRequest) => {
    setApproveTarget(request);
    setPenalty("");
  };

  const handleApprove = () => {
    if (!approveTarget) return;
    const value = Number(penalty);
    if (!penalty.trim() || Number.isNaN(value) || value < 0) {
      toast.error("جریمه لغو را وارد کنید (عدد بزرگ‌تر یا مساوی صفر).");
      return;
    }
    approve.mutate(
      {
        requestId: approveTarget.id,
        payload: { cancellation_penalty: value },
      },
      {
        onSuccess: () => {
          toast.success("درخواست لغو تایید شد.");
          setApproveTarget(null);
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

      <div className="overflow-hidden rounded-xl border border-gray-200">
        {isLoading ? (
          <div className="flex h-40 items-center justify-center bg-white">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : requests.length === 0 ? (
          <p className="bg-white py-16 text-center text-sm text-gray-400">
            درخواست لغوی در انتظار بررسی وجود ندارد.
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
                      <Badge tone="amber">
                        {request.status_label ?? "در انتظار تایید مالی"}
                      </Badge>
                    </td>
                    <td className="p-4">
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
                          onClick={() => openApprove(request)}
                        >
                          تایید لغو
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={approveTarget != null}
        onClose={() => setApproveTarget(null)}
        title="تایید لغو سفارش"
      >
        <div className="flex flex-col gap-4">
          <p className="text-right text-xs text-gray-600">
            برای تایید لغو، مبلغ جریمه لغو را وارد کنید. مبلغ بازگشتی به کیف پول
            مشتری برابر است با مبلغ پرداخت‌شده منهای جریمه.
          </p>
          <FormField label="جریمه لغو *">
            <PriceInput
              value={penalty}
              onValueChange={setPenalty}
              placeholder="مبلغ جریمه"
            />
          </FormField>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button
              variant="ghost"
              className="border border-zinc-900 bg-white text-zinc-900"
              onClick={() => setApproveTarget(null)}
            >
              انصراف
            </Button>
            <Button
              variant="default"
              onClick={handleApprove}
              disabled={approve.isPending}
            >
              {approve.isPending ? "در حال ثبت..." : "تایید و لغو سفارش"}
            </Button>
          </div>
        </div>
      </Modal>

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
