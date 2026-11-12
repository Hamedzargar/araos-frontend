"use client";

// features/pre-invoices/components/pre-invoice-checklist-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checklist, type ChecklistStep } from "@/components/ui/checklist";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import { resolveMediaUrl } from "@/features/media/services/media.service";
import { formatApiError } from "@/lib/api-error";
import { useCancelPreInvoice, usePreInvoice } from "../hooks/use-pre-invoices";
import { PreInvoiceConversionProgress } from "./pre-invoice-conversion-progress";

export function PreInvoiceChecklistPage({ id }: { id: number }) {
  const router = useRouter();
  const { data: invoice, isLoading } = usePreInvoice(id);
  const cancel = useCancelPreInvoice(id);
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

  const tracking = invoice.tracking;
  const slaUploaded =
    tracking?.sla_uploaded ?? invoice.customer_approved ?? false;
  const paidPercent = tracking?.paid_percent ?? 0;
  const thresholdPercent = tracking?.threshold_percent ?? 70;
  const paymentReachedThreshold = paidPercent >= thresholdPercent;
  const financeApproved = tracking?.finance_approved ?? invoice.is_invoice;

  const openDocument = () =>
    router.push(`/dashboard/pre-invoices/${id}/document`);

  const handleCancel = (reasonId: number, notes: string) => {
    cancel.mutate(
      {
        rejection_reason_id: reasonId,
        rejection_notes: notes || undefined,
      },
      {
        onSuccess: () => {
          toast.success("سفارش لغو شد");
          setCancelOpen(false);
        },
        onError: (error) =>
          toast.error(formatApiError(error, "خطا در لغو سفارش")),
      }
    );
  };

  const steps: ChecklistStep[] = [
    {
      key: "created",
      title: "ایجاد پیش‌فاکتور",
      description: "توسط کارشناس فروش",
      done: true,
      status: "done",
      action: (
        <Button variant="outline" size="sm" onClick={openDocument}>
          نمایش
        </Button>
      ),
    },
    {
      key: "sla",
      title: "تایید SLA توسط مشتری",
      description: "ارسال لینک برای مشتری",
      done: slaUploaded,
      status: slaUploaded ? "done" : "pending",
      statusLabel: slaUploaded ? undefined : "در انتظار آپلود فایل",
      statusTone: slaUploaded ? undefined : "amber",
      action: slaUploaded ? (
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            invoice.sla_url &&
            window.open(resolveMediaUrl(invoice.sla_url), "_blank")
          }
        >
          نمایش
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push(`/dashboard/pre-invoices/${id}/sla`)}
        >
          ارسال SLA
        </Button>
      ),
    },
    {
      key: "payment",
      title: "ثبت پرداخت",
      description: "درگاه آنلاین یا بارگذاری فیش",
      done: paymentReachedThreshold,
      status: paymentReachedThreshold ? "done" : "pending",
      statusLabel: paymentReachedThreshold ? undefined : "در انتظار پرداخت",
      statusTone: paymentReachedThreshold ? undefined : "amber",
      action: (
        <Button
          variant="outline"
          size="sm"
          disabled={!slaUploaded}
          onClick={() => router.push(`/dashboard/pre-invoices/${id}/payment`)}
        >
          ثبت فیش
        </Button>
      ),
    },
    {
      key: "finance",
      title: "تایید واحد مالی",
      description: "تصمیم نهایی در کارتابل مالی",
      done: financeApproved,
      status: financeApproved ? "done" : "pending",
      statusLabel: financeApproved ? undefined : "در انتظار تایید",
      statusTone: financeApproved ? undefined : "amber",
      action: (
        <Button variant="outline" size="sm" onClick={openDocument}>
          نمایش
        </Button>
      ),
    },
  ];

  const doneCount = steps.filter((step) => step.done).length;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-2">
        <div className="mt-4 flex flex-col justify-between gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center">
          <Badge tone="gray">{invoice.status_label ?? "پیش‌فاکتور"}</Badge>
          <div className="text-right">
            <h1 className="mb-1 text-lg font-bold text-gray-900">
              سفارش {invoice.customer?.legal_name ?? ""}
            </h1>
            <p className="text-xs text-gray-500">شماره سفارش: {invoice.id}</p>
          </div>
        </div>
      </div>

      <PreInvoiceConversionProgress
        paidPercent={paidPercent}
        thresholdPercent={thresholdPercent}
      />

      <Checklist
        title="چک لیست تبدیل به فاکتور"
        done={doneCount}
        total={steps.length}
        steps={steps}
        headerAction={
          <Button
            variant="outline"
            size="sm"
            disabled={invoice.status !== "pre_invoice" || cancel.isPending}
            onClick={() => setCancelOpen(true)}
          >
            درخواست لغو سفارش
          </Button>
        }
      />

      <RejectionModal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="درخواست لغو سفارش"
        reasons={reasons ?? []}
        onSubmit={handleCancel}
        isLoading={cancel.isPending}
      />
    </div>
  );
}
