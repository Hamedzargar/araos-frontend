"use client";

// features/pre-invoices/components/pre-invoice-checklist-page.tsx
import { invoiceStatusTone } from "../types";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checklist, type ChecklistStep } from "@/components/ui/checklist";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { SectionCard } from "@/components/ui/section-card";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import {
  canManageInvoiceRecord,
  canManagePreInvoiceRecord,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  CREDIT_QUERY_KEYS,
  FINANCE_CREDIT_QUERY_KEYS,
  FINANCE_PAYMENT_QUERY_KEYS,
} from "@/features/credits/hooks/use-credits";
import { CUSTOMER_QUERY_KEYS } from "@/features/customers/hooks/use-customers";
import { resolveMediaUrl } from "@/features/media/services/media.service";
import { SALES_COUPON_QUERY_KEYS } from "@/features/sales-coupons/hooks/use-sales-coupons";
import { formatApiError } from "@/lib/api-error";
import {
  useCancelPreInvoice,
  usePreInvoice,
  useTransitionPreInvoiceStatus,
} from "../hooks/use-pre-invoices";
import type { InvoicePayment, PreInvoicePipelineStage } from "../types";
import { PreInvoiceConversionProgress } from "./pre-invoice-conversion-progress";

export function PreInvoiceChecklistPage({ id }: { id: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const { data: invoice, isLoading } = usePreInvoice(id);
  const cancel = useCancelPreInvoice(id);
  const transition = useTransitionPreInvoiceStatus(id);
  const { data: reasons } = useRejectionReasons("pre_invoice");
  const [cancelOpen, setCancelOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!invoice) return null;

  const canManage = invoice.is_invoice
    ? canManageInvoiceRecord(permissions, invoice.created_by, admin?.id)
    : canManagePreInvoiceRecord(permissions, invoice.created_by, admin?.id);

  const tracking = invoice.tracking;
  const paidPercent = tracking?.paid_percent ?? 0;
  const thresholdPercent = tracking?.threshold_percent ?? 70;

  const stages = invoice.stages ?? [];
  const stagesProgress = invoice.stages_progress;
  const doneCount =
    stagesProgress?.done ??
    stages.filter((stage) => stage.state === "done").length;
  const total = stagesProgress?.total ?? stages.length;

  // Only surface the rejection banner while the most recent payment is the
  // rejected one. Once a newer payment is registered, the banner is stale.
  const latestPayment = (invoice.payments ?? [])
    .filter((payment) => payment.method !== "coupon")
    .reduce<InvoicePayment | undefined>(
      (latest, payment) =>
        !latest || payment.id > latest.id ? payment : latest,
      undefined
    );
  const rejectedPayment =
    latestPayment?.status === "rejected" ? latestPayment : undefined;

  const handleCancel = (reasonId: number, notes: string) => {
    cancel.mutate(
      {
        rejection_reason_id: reasonId,
        rejection_notes: notes || undefined,
      },
      {
        onSuccess: (updatedInvoice) => {
          if (updatedInvoice.status === "cancelled") {
            toast.success("سفارش لغو شد");
            queryClient.invalidateQueries({ queryKey: CUSTOMER_QUERY_KEYS.all });
            queryClient.invalidateQueries({
              queryKey: SALES_COUPON_QUERY_KEYS.all,
            });
            queryClient.invalidateQueries({ queryKey: CREDIT_QUERY_KEYS.all });
            queryClient.invalidateQueries({
              queryKey: FINANCE_CREDIT_QUERY_KEYS.all,
            });
            queryClient.invalidateQueries({
              queryKey: FINANCE_PAYMENT_QUERY_KEYS.all,
            });
          } else {
            toast.success("درخواست لغو ثبت شد و در انتظار تایید مالی است");
          }
          setCancelOpen(false);
        },
        onError: (error) =>
          toast.error(formatApiError(error, "??? ?? ??? ?????")),
      }
    );
  };

  const handleStageAction = (stage: PreInvoicePipelineStage) => {
    switch (stage.next_action) {
      case "view_document":
        router.push(`/dashboard/pre-invoices/${id}/document`);
        break;
      case "view_sla":
        if (invoice.sla_url) {
          window.open(resolveMediaUrl(invoice.sla_url), "_blank");
        } else {
          router.push(`/dashboard/pre-invoices/${id}/sla`);
        }
        break;
      case "upload_sla":
        router.push(`/dashboard/pre-invoices/${id}/sla`);
        break;
      case "add_payment":
      case "upload_receipt":
        router.push(`/dashboard/pre-invoices/${id}/payment`);
        break;
      case "start_supply":
        transition.mutate(
          { status: "supply" },
          {
            onSuccess: () => toast.success("????? ????? ????? ?? ????"),
            onError: (error) =>
              toast.error(formatApiError(error, "??? ?? ????? ?????")),
          }
        );
        break;
      case "complete_delivery":
        transition.mutate(
          { status: "completed" },
          {
            onSuccess: () => toast.success("????? ????? ????? ?? ????"),
            onError: (error) =>
              toast.error(formatApiError(error, "??? ?? ????? ?????")),
          }
        );
        break;
      default:
        break;
    }
  };

  const steps: ChecklistStep[] = stages.map((stage, index) => {
    const isDone = stage.state === "done";
    const isRejected = stage.state === "rejected";
    const isCancelled = stage.state === "cancelled";
    // A step can only be acted on when the previous step is done.
    const previousDone = index === 0 || stages[index - 1]?.state === "done";
    const disabled = !canManage || !stage.can_act || !previousDone;
    const isCurrent = canManage && stage.can_act === true && previousDone;
    const status: ChecklistStep["status"] = isDone
      ? "done"
      : isRejected
        ? "rejected"
        : isCurrent
          ? "current"
          : "pending";
    const statusTone = isDone
      ? "green"
      : isRejected || isCancelled
        ? "red"
        : isCurrent
          ? "blue"
          : "gray";

    return {
      key: stage.key,
      title: stage.label,
      description: stage.blocked_reason ?? undefined,
      done: isDone,
      status,
      statusLabel: stage.state_label ?? undefined,
      statusTone,
      badge:
        stage.key === "payment" && (stage.payments_count ?? 0) > 0
          ? `${stage.payments_count} پرداخت`
          : undefined,
      disabled,
      action: stage.next_action ? (
        <Button
          variant={isCurrent ? "primary" : "outline"}
          size="sm"
          disabled={disabled}
          onClick={() => handleStageAction(stage)}
        >
          {stage.next_action_label ?? "مشاهده"}
        </Button>
      ) : undefined,
    };
  });

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-2">
        <div className="mt-4 flex flex-col justify-between gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center">
          <div className="text-right">
            <h1 className="mb-1 text-lg font-bold text-gray-900">
              سفارش {invoice.customer?.legal_name ?? ""}
            </h1>
            <p className="text-xs text-gray-500">کد سفارش: {invoice.id}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone={invoiceStatusTone(invoice.status)}>
              {invoice.status_label ?? "پیش‌فاکتور"}
            </Badge>
            {invoice.cancellation_pending && (
              <Badge tone="amber">در انتظار تایید مالی</Badge>
            )}
            {invoice.is_delayed && (
              <Badge tone="red">
                تاخیر
                {invoice.delay_cause_label
                  ? ` — ${invoice.delay_cause_label}`
                  : ""}
                {invoice.delayed_delivery_date
                  ? ` (تحویل ${invoice.delayed_delivery_date})`
                  : ""}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {invoice.cancellation_pending && (
        <Alert tone="warning" title="در انتظار تایید مالی">
          درخواست لغو این سفارش ثبت شده و در انتظار تایید واحد مالی است.
        </Alert>
      )}

      {invoice.cancellation_status === "rejected" && (
        <Alert tone="danger" title="درخواست لغو رد شد">
          <div className="flex flex-col gap-1">
            {invoice.cancellation?.rejection_reason_title && (
              <span>
                دلیل رد: {invoice.cancellation.rejection_reason_title}
              </span>
            )}
            {invoice.cancellation?.rejection_notes && (
              <span>توضیحات: {invoice.cancellation.rejection_notes}</span>
            )}
            <span>
              در صورت نیاز می‌توانید درخواست لغو جدید ثبت کنید.
            </span>
          </div>
        </Alert>
      )}

      {rejectedPayment && (
        <Alert
          tone="danger"
          title={rejectedPayment.rejection_reason_title ?? "پرداخت رد شده است"}
        >
          <p>
            {rejectedPayment.rejection_notes ??
              "آخرین پرداخت این سفارش توسط واحد مالی رد شده است. برای ادامه، یک پرداخت جدید ثبت کنید."}
          </p>
        </Alert>
      )}

      <PreInvoiceConversionProgress
        paidPercent={paidPercent}
        thresholdPercent={thresholdPercent}
      />

      <Checklist
        title="چک لیست تبدیل به فاکتور"
        done={doneCount}
        total={total}
        steps={steps}
      />

      {/* sady: دکمه درخواست لغو سفارش به کادر جدا در پایین صفحه منتقل شد */}
      <SectionCard title="لغو سفارش">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-600">
            در صورت نیاز می‌توانید درخواست لغو این سفارش را ثبت کنید.
          </p>
          <Button
            variant="outline"
            size="sm"
            disabled={
              !canManage ||
              !invoice.can_request_cancellation ||
              cancel.isPending
            }
            onClick={() => setCancelOpen(true)}
          >
            درخواست لغو سفارش
          </Button>
        </div>
      </SectionCard>

      <RejectionModal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="درخواست لغو سفارش"
        reasons={reasons ?? []}
        onSubmit={handleCancel}
        isLoading={cancel.isPending}
        notesRequired
      />
    </div>
  );
}
