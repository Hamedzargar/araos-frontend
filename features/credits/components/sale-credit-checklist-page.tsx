// features/credits/components/sale-credit-checklist-page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePreInvoice } from "@/features/pre-invoices/hooks/use-pre-invoices";
import { useCredit } from "../hooks/use-credits";
import type { CreditStatus } from "../types";
import { CreditDetailsModal } from "./credit-details-modal";
import { CreditProductInfo } from "./credit-product-info";
import { SignedDocumentUploadModal } from "./signed-document-upload-modal";

type ItemState = "done" | "pending" | "todo";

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

const STATE_TONE: Record<ItemState, "green" | "amber" | "gray"> = {
  done: "green",
  pending: "amber",
  todo: "gray",
};

function ChecklistItem({
  title,
  state,
  stateLabel,
  actionLabel,
  onAction,
  actionDisabled,
  actionVariant = "outline",
}: {
  title: string;
  state: ItemState;
  stateLabel: string;
  actionLabel: string;
  onAction: () => void;
  actionDisabled?: boolean;
  actionVariant?: "default" | "outline";
}) {
  return (
    <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-gray-200 p-4 sm:flex-row">
      <Button
        variant={actionVariant}
        size="sm"
        className="w-full px-6 py-2 text-xs font-bold sm:w-auto"
        onClick={onAction}
        disabled={actionDisabled}
      >
        {actionLabel}
      </Button>

      <Badge
        tone={STATE_TONE[state]}
        className="w-full justify-center px-4 py-1.5 text-[11px] sm:w-auto"
      >
        {stateLabel}
      </Badge>

      <div className="flex w-full items-center justify-end gap-3 sm:w-auto">
        <div className="text-right">
          <div className="text-sm font-bold text-gray-900">{title}</div>
        </div>
        <CheckCircle2
          className={
            state === "done" ? "h-5 w-5 text-green-600" : "h-5 w-5 text-gray-400"
          }
        />
      </div>
    </div>
  );
}

export function SaleCreditChecklistPage({ invoiceId }: { invoiceId: number }) {
  const router = useRouter();
  const { data: invoice, isLoading: invoiceLoading } = usePreInvoice(invoiceId);
  const creditId =
    invoice?.credit?.id ?? invoice?.credits?.[0]?.id ?? 0;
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

  return (
    <div className="flex w-full flex-col gap-6">
      <CreditProductInfo invoice={invoice} />

      <div className="flex flex-col gap-6 rounded-xl border border-gray-200 p-6">
        <div className="border-b border-gray-200 pb-4 text-right">
          <h2 className="text-sm font-bold text-gray-900">
            چک‌لیست درخواست اعتبار ({completed} از ۶ انجام شده)
          </h2>
        </div>

        {!credit ? (
          <div className="flex flex-col items-center gap-4 py-8">
            <p className="text-sm text-gray-500">
              هنوز درخواست اعتباری برای این سفارش ثبت نشده است.
            </p>
            <Button
              variant="default"
              onClick={() =>
                router.push(
                  `/dashboard/sales/credits/request?invoice=${invoiceId}`
                )
              }
            >
              ثبت درخواست اعتبار
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <ChecklistItem
              title="درخواست اعتبار"
              state="done"
              stateLabel="انجام شده"
              actionLabel="نمایش"
              onAction={openDetails}
            />

            <ChecklistItem
              title="ارسال فرم تایید برای مشتری"
              state={rank >= 2 ? "done" : rank === 1 ? "pending" : "todo"}
              stateLabel={
                rank >= 2
                  ? "انجام شده"
                  : rank === 1
                    ? "در انتظار ارسال"
                    : "انجام نشده"
              }
              actionLabel={rank === 1 ? "ارسال فرم تایید" : "نمایش"}
              actionVariant={rank === 1 ? "default" : "outline"}
              onAction={rank === 1 ? goCustomer : openDetails}
              actionDisabled={rank === 0}
            />

            <ChecklistItem
              title="تایید مشتری"
              state={rank >= 3 ? "done" : rank === 2 ? "pending" : "todo"}
              stateLabel={
                rank >= 3
                  ? "انجام شده"
                  : rank === 2
                    ? "در انتظار تایید مشتری"
                    : "انجام نشده"
              }
              actionLabel={rank === 2 ? "آپلود فرم امضا شده" : "نمایش"}
              actionVariant={rank === 2 ? "default" : "outline"}
              onAction={rank === 2 ? () => setUploadOpen(true) : openDetails}
              actionDisabled={rank < 2}
            />

            <ChecklistItem
              title="تایید مالی و ارسال کد اعتبار"
              state={rank >= 4 ? "done" : rank === 3 ? "pending" : "todo"}
              stateLabel={
                rank >= 4
                  ? "انجام شده"
                  : rank === 3
                    ? "در انتظار"
                    : "انجام نشده"
              }
              actionLabel="نمایش"
              onAction={openDetails}
              actionDisabled={rank < 3}
            />

            <ChecklistItem
              title="مصرف کد اعتبار اختصاصی سفارش"
              state={rank >= 5 ? "done" : rank === 4 ? "pending" : "todo"}
              stateLabel={
                rank >= 5
                  ? "مصرف شده"
                  : rank === 4
                    ? "مصرف نشده"
                    : "مصرف نشده"
              }
              actionLabel={rank === 4 ? "مصرف کد" : "نمایش"}
              actionVariant={rank === 4 ? "default" : "outline"}
              onAction={goPayment}
              actionDisabled={rank < 4}
            />

            <ChecklistItem
              title="تسویه بدهی"
              state={rank >= 6 ? "done" : rank === 5 ? "pending" : "todo"}
              stateLabel={
                rank >= 6
                  ? "انجام شده"
                  : rank === 5
                    ? "انجام نشده"
                    : "انجام نشده"
              }
              actionLabel="باز کردن"
              onAction={goFinancePayments}
              actionDisabled={rank < 5}
            />
          </div>
        )}
      </div>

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
