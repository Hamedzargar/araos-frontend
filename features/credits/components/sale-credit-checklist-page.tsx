// features/credits/components/sale-credit-checklist-page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checklist, type ChecklistStep } from "@/components/ui/checklist";
import { usePreInvoice } from "@/features/pre-invoices/hooks/use-pre-invoices";
import {
  canManageSalesCredits,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useCredit } from "../hooks/use-credits";
import type { CreditStatus } from "../types";
import { CreditDetailsModal } from "./credit-details-modal";
import { CreditProductInfo } from "./credit-product-info";
import { SignedDocumentUploadModal } from "./signed-document-upload-modal";

const STATUS_RANK: Record<CreditStatus, number> = {
  requested: 1,
  customer_confirmed: 2,
  signed_document_uploaded: 3,
  approved: 4,
  consumed: 5,
  paid: 6,
  rejected: 0,
  cancelled: 0,
};

function stepStatus(
  rank: number,
  threshold: number
): "done" | "current" | "pending" {
  if (rank >= threshold) return "done";
  if (rank === threshold - 1) return "current";
  return "pending";
}

export function SaleCreditChecklistPage({ invoiceId }: { invoiceId: number }) {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canManage = canManageSalesCredits(permissions);
  const { data: invoice, isLoading: invoiceLoading } = usePreInvoice(invoiceId);
  const creditId = invoice?.credit?.id ?? invoice?.credits?.[0]?.id ?? 0;
  const { data: credit, isLoading: creditLoading } = useCredit(creditId);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  if (invoiceLoading || (creditId > 0 && creditLoading)) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!invoice) return null;

  const rank = credit ? STATUS_RANK[credit.status] : 0;
  const completed = credit ? Math.min(rank, 6) : 0;

  const openDetails = () => setDetailsOpen(true);
  const goCustomer = () =>
    router.push(`/dashboard/sales/credits/${invoiceId}/customer`);
  const goPayment = () =>
    router.push(`/dashboard/pre-invoices/${invoiceId}/payment`);
  const goFinancePayments = () => router.push("/dashboard/finance/payments");

  const actionButton = (
    label: string,
    onClick: () => void,
    opts: { disabled?: boolean; primary?: boolean } = {}
  ) => (
    <Button
      variant={opts.primary ? "default" : "outline"}
      size="sm"
      onClick={onClick}
      disabled={!canManage || opts.disabled}
    >
      {label}
    </Button>
  );

  const steps: ChecklistStep[] = credit
    ? [
        {
          key: "request",
          title: "درخواست اعتبار",
          description: "ثبت درخواست توسط کارشناس فروش",
          done: true,
          status: "done",
          action: actionButton("نمایش", openDetails),
        },
        {
          key: "send",
          title: "ارسال فرم تایید برای مشتری",
          description: "ارسال لینک/فرم تایید به مشتری",
          status: stepStatus(rank, 2),
          statusLabel:
            rank >= 2
              ? "انجام شده"
              : rank === 1
                ? "در انتظار ارسال"
                : "انجام نشده",
          statusTone: rank >= 2 ? "green" : rank === 1 ? "blue" : "gray",
          action:
            rank === 1
              ? actionButton("ارسال فرم تایید", goCustomer, { primary: true })
              : actionButton("نمایش", openDetails, { disabled: rank === 0 }),
        },
        {
          key: "customer",
          title: "تایید مشتری",
          description: "دریافت فرم امضاشده از مشتری",
          status: stepStatus(rank, 3),
          statusLabel:
            rank >= 3
              ? "انجام شده"
              : rank === 2
                ? "در انتظار تایید مشتری"
                : "انجام نشده",
          statusTone: rank >= 3 ? "green" : rank === 2 ? "blue" : "gray",
          action:
            rank === 2
              ? actionButton("آپلود فرم امضا شده", () => setUploadOpen(true), {
                  primary: true,
                })
              : actionButton("نمایش", openDetails, { disabled: rank < 2 }),
        },
        {
          key: "finance",
          title: "تایید مالی و ارسال کد اعتبار",
          description: "تصمیم واحد مالی و صدور کد اعتبار",
          status: stepStatus(rank, 4),
          statusLabel:
            rank >= 4 ? "انجام شده" : rank === 3 ? "در انتظار" : "انجام نشده",
          statusTone: rank >= 4 ? "green" : rank === 3 ? "blue" : "gray",
          action: actionButton("نمایش", openDetails, { disabled: rank < 3 }),
        },
        {
          key: "consume",
          title: "مصرف کد اعتبار اختصاصی سفارش",
          description: "ورود کد اعتبار در صفحه ثبت پرداخت",
          status: stepStatus(rank, 5),
          statusLabel:
            rank >= 5 ? "مصرف شده" : rank === 4 ? "مصرف نشده" : "انجام نشده",
          statusTone: rank >= 5 ? "green" : rank === 4 ? "blue" : "gray",
          action:
            rank === 4
              ? actionButton("مصرف کد", goPayment, { primary: true })
              : actionButton("نمایش", openDetails, { disabled: rank < 4 }),
        },
        {
          key: "settle",
          title: "تسویه بدهی",
          description: "پیگیری پرداخت اعتباری در صف مالی",
          status: stepStatus(rank, 6),
          statusLabel:
            rank >= 6 ? "انجام شده" : rank === 5 ? "در انتظار" : "انجام نشده",
          statusTone: rank >= 6 ? "green" : rank === 5 ? "blue" : "gray",
          action: actionButton("باز کردن", goFinancePayments, {
            disabled: rank < 5,
          }),
        },
      ]
    : [];

  return (
    <div className="flex w-full flex-col gap-6">
      <CreditProductInfo invoice={invoice} />

      {!credit ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 py-8">
          <p className="text-sm text-gray-500">
            هنوز درخواست اعتباری برای این سفارش ثبت نشده است.
          </p>
          {canManage && (
            <Button
              variant="default"
              onClick={() =>
                router.push(`/dashboard/sales/credits/request?invoice=${invoiceId}`)
              }
            >
              ثبت درخواست اعتبار
            </Button>
          )}
        </div>
      ) : (
        <Checklist
          title="چک‌لیست درخواست اعتبار"
          done={completed}
          total={steps.length}
          steps={steps}
        />
      )}

      <CreditDetailsModal
        credit={detailsOpen ? (credit ?? null) : null}
        onClose={() => setDetailsOpen(false)}
      />

      <SignedDocumentUploadModal
        credit={uploadOpen ? (credit ?? null) : null}
        onClose={() => setUploadOpen(false)}
      />
    </div>
  );
}
