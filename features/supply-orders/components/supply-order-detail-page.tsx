"use client";

// features/supply-orders/components/supply-order-detail-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checklist, type ChecklistStep } from "@/components/ui/checklist";
import { InfoTile } from "@/components/ui/info-tile";
import { SectionCard } from "@/components/ui/section-card";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import { formatPrice } from "@/lib/utils";
import {
  useSupplyOrder,
  useSupplyOrderMutations,
} from "../hooks/use-supply-orders";
import {
  SupplyComponentHeader,
  SupplyComponentSpecs,
} from "./supply-component-info";
import { SupplyRequestModal } from "./supply-request-modal";
import { SupplyPaymentModal } from "./supply-payment-modal";
import type { SupplyOrderStage, SupplyStageStatus } from "../types";

const STAGE_META: Record<
  SupplyStageStatus,
  Pick<ChecklistStep, "status" | "statusTone" | "done">
> = {
  pending: { status: "pending", statusTone: "gray", done: false },
  in_progress: { status: "current", statusTone: "blue", done: false },
  done: { status: "done", statusTone: "green", done: true },
  rejected: { status: "rejected", statusTone: "red", done: false },
};

const STAGE_ACTION: Record<SupplyStageStatus, string> = {
  pending: "باز کردن",
  in_progress: "ادامه",
  done: "نمایش",
  rejected: "ویرایش",
};

const REQUEST_TONE: Record<string, "gray" | "green" | "red"> = {
  pending: "gray",
  approved: "green",
  rejected: "red",
};

function money(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

export function SupplyOrderDetailPage({ orderId }: { orderId: number }) {
  const router = useRouter();
  const { data: order, isLoading } = useSupplyOrder(orderId);
  const { accept, approveRequest, rejectRequest } = useSupplyOrderMutations();
  const { data: reasons } = useRejectionReasons("supply_order");
  const [requestOpen, setRequestOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [rejectRequestId, setRejectRequestId] = useState<number | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) {
    return <p className="text-sm text-gray-500">سفارش یافت نشد.</p>;
  }

  const component = order.component;
  const stages = order.stages ?? [];
  const doneCount =
    order.stages_progress?.done ??
    stages.filter((stage) => stage.status === "done").length;
  const supplierName = order.supplier?.name ?? order.supplier_name;
  const request = order.request;
  const canAccept = !order.supplier_accepted_at;
  const canRequest =
    Boolean(order.supplier_accepted_at) &&
    (!request || request.status === "rejected");
  const canDecideRequest = request?.status === "pending";

  const openStage = (stage: SupplyOrderStage) => {
    if (stage.key === "buying") {
      router.push(`/dashboard/supply-orders/${orderId}/buying`);
    } else if (stage.key === "warehouse_delivery") {
      router.push(`/dashboard/supply-orders/${orderId}/delivery`);
    } else if (stage.key === "warehouse_approval") {
      router.push(`/dashboard/supply-orders/${orderId}/warehouse-approval`);
    } else {
      toast.info("این بخش به‌زودی اضافه می‌شود.");
    }
  };

  const steps: ChecklistStep[] = stages.map((stage) => {
    const meta = STAGE_META[stage.status] ?? STAGE_META.pending;
    return {
      key: stage.key,
      title: stage.label,
      description: stage.notes ?? undefined,
      ...meta,
      statusLabel: stage.status_label,
      action: (
        <Button variant="outline" size="sm" onClick={() => openStage(stage)}>
          {STAGE_ACTION[stage.status] ?? "باز کردن"}
        </Button>
      ),
    };
  });

  return (
    <div className="flex w-full flex-col gap-4">
      {component && (
        <SectionCard contentClassName="flex flex-col gap-6 p-6">
          <SupplyComponentHeader
            item={component}
            onDetails={() =>
              router.push(`/dashboard/products/${component.product_id}`)
            }
          />
          <SupplyComponentSpecs item={component} supplierName={supplierName} />
        </SectionCard>
      )}

      <SectionCard title="مبالغ" headerStyle="bar">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <InfoTile label="مبلغ سیستمی" value={money(order.system_amount)} />
          <InfoTile label="مبلغ فاکتور" value={money(order.document_amount)} />
          <InfoTile
            label="مبلغ درخواستی"
            value={money(order.requested_amount)}
          />
          <InfoTile label="پرداخت شده" value={money(order.paid_amount)} />
        </div>
      </SectionCard>

      <SectionCard title="درخواست تامین" headerStyle="bar">
        {request ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <InfoTile
                label="وضعیت"
                value={
                  <Badge tone={REQUEST_TONE[request.status] ?? "gray"}>
                    {request.status_label ?? request.status}
                  </Badge>
                }
              />
              <InfoTile
                label="مبلغ فاکتور"
                value={money(request.document_amount)}
              />
              <InfoTile
                label="مبلغ درخواستی"
                value={money(request.requested_amount)}
              />
            </div>

            {request.invoice_media?.url && (
              <a
                href={request.invoice_media.url}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-600 hover:underline"
              >
                مشاهده فاکتور
              </a>
            )}

            {canDecideRequest && (
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  disabled={rejectRequest.isPending}
                  onClick={() => setRejectRequestId(request.id)}
                >
                  رد درخواست
                </Button>
                <Button
                  variant="default"
                  disabled={approveRequest.isPending}
                  onClick={() =>
                    approveRequest.mutate(
                      { id: orderId, requestId: request.id },
                      {
                        onSuccess: () => toast.success("درخواست تایید شد"),
                        onError: () => toast.error("تایید ناموفق بود"),
                      }
                    )
                  }
                >
                  {approveRequest.isPending ? "در حال ثبت..." : "تایید درخواست"}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-500">درخواستی ثبت نشده است.</p>
        )}
      </SectionCard>

      <SectionCard
        title="پرداخت‌ها"
        headerStyle="bar"
        contentClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-white">
                <th className="p-3 font-bold text-gray-900">روش</th>
                <th className="p-3 text-center font-bold text-gray-900">مبلغ</th>
                <th className="p-3 text-center font-bold text-gray-900">
                  تاریخ
                </th>
                <th className="p-3 text-center font-bold text-gray-900">
                  مرجع
                </th>
              </tr>
            </thead>
            <tbody>
              {(order.payments ?? []).map((payment) => (
                <tr key={payment.id} className="border-b border-gray-100">
                  <td className="p-3 text-gray-800">
                    {payment.method_label ?? payment.method}
                  </td>
                  <td className="p-3 text-center text-gray-800">
                    {money(payment.amount)}
                  </td>
                  <td className="p-3 text-center text-gray-600">
                    {payment.paid_at ?? "—"}
                  </td>
                  <td className="p-3 text-center text-gray-600" dir="ltr">
                    {payment.reference ?? "—"}
                  </td>
                </tr>
              ))}
              {(order.payments ?? []).length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-gray-400">
                    پرداختی ثبت نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {(order.rejections ?? []).length > 0 && (
        <SectionCard title="ردها" headerStyle="bar">
          <div className="flex flex-col gap-2">
            {(order.rejections ?? []).map((rejection) => (
              <div
                key={rejection.id}
                className="flex items-center justify-between rounded-lg border border-gray-100 p-3 text-xs"
              >
                <span className="text-gray-800">
                  {rejection.rejection_reason_title ?? "—"}
                </span>
                <span className="text-gray-500">
                  {rejection.stage_label ?? rejection.stage}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <Checklist
        title="چک‌لیست خرید کالا"
        done={doneCount}
        total={stages.length}
        steps={steps}
        className="bg-white"
      />

      <div className="flex justify-end gap-2 pb-4">
        {canAccept && (
          <Button
            variant="default"
            disabled={accept.isPending}
            onClick={() =>
              accept.mutate(orderId, {
                onSuccess: () => toast.success("سفارش پذیرفته شد"),
                onError: () => toast.error("پذیرش ناموفق بود"),
              })
            }
          >
            {accept.isPending ? "در حال ثبت..." : "پذیرش سفارش"}
          </Button>
        )}
        {canRequest && (
          <Button variant="default" onClick={() => setRequestOpen(true)}>
            ثبت درخواست
          </Button>
        )}
        <Button variant="outline" onClick={() => setPaymentOpen(true)}>
          ثبت پرداخت
        </Button>
      </div>

      <SupplyRequestModal
        order={order}
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
      />
      <SupplyPaymentModal
        order={order}
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
      />

      <RejectionModal
        open={rejectRequestId != null}
        onClose={() => setRejectRequestId(null)}
        reasons={reasons ?? []}
        isLoading={rejectRequest.isPending}
        title="رد درخواست تامین"
        onSubmit={(reasonId, notes) => {
          if (rejectRequestId == null) return;
          rejectRequest.mutate(
            {
              id: orderId,
              requestId: rejectRequestId,
              payload: {
                rejection_reason_id: reasonId,
                notes: notes || null,
              },
            },
            {
              onSuccess: () => {
                toast.success("درخواست رد شد");
                setRejectRequestId(null);
              },
              onError: () => toast.error("رد ناموفق بود"),
            }
          );
        }}
      />
    </div>
  );
}
