// features/credits/components/finance-credit-detail-page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageIcon, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { InfoTile } from "@/components/ui/info-tile";
import { MediaImage } from "@/components/ui/media-image";
import { PriceInput } from "@/components/ui/price-input";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { useCustomer } from "@/features/customers/hooks/use-customers";
import { usePreInvoice } from "@/features/pre-invoices/hooks/use-pre-invoices";
import { resolveMediaUrl } from "@/features/media/services/media.service";
import { getApiFieldErrors } from "@/lib/api-error";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import {
  canManageFinanceCredits,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useCreditRejectionReasons,
  useFinanceCredit,
  useFinanceCreditMutations,
} from "../hooks/use-credits";
import { creditRemainingAmount } from "../lib/credit-remaining";
import type { Credit } from "../types";
import { CreditGeneratedCodeModal } from "./credit-generated-code-modal";
import { CreditStatusBadge } from "./credit-status-badge";

function ApprovalForm({
  credit,
  onApprove,
  onReject,
  isApproving,
  error,
  maxAmount,
  onAmountChange,
}: {
  credit: Credit;
  onApprove: (amount: number) => void;
  onReject: () => void;
  isApproving: boolean;
  error?: string | null;
  maxAmount?: number | null;
  onAmountChange?: () => void;
}) {
  const [approvedAmount, setApprovedAmount] = useState(
    String(credit.requested_amount)
  );

  return (
    <div className="flex flex-col gap-4">
      <FormField
        label="مبلغ پرداخت *"
        error={error ?? undefined}
        hint={
          maxAmount != null ? (
            <span className="text-xs text-gray-400">
              حداکثر: {formatPrice(maxAmount)} ریال
            </span>
          ) : undefined
        }
      >
        <PriceInput
          value={approvedAmount}
          onValueChange={(value) => {
            setApprovedAmount(value);
            onAmountChange?.();
          }}
          placeholder="مثال: ۱۳۴,۰۰۰,۰۰۰ ریال"
        />
      </FormField>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          className="border-gray-800 text-gray-900"
          onClick={onReject}
          disabled={isApproving}
        >
          رد درخواست
        </Button>
        <Button
          variant="default"
          onClick={() => onApprove(Number(approvedAmount))}
          disabled={isApproving || Number(approvedAmount) < 1}
        >
          {isApproving ? "در حال تایید..." : "تایید و ساخت کد"}
        </Button>
      </div>
    </div>
  );
}

export function FinanceCreditDetailPage({ creditId }: { creditId: number }) {
  const router = useRouter();
  const { data: credit, isLoading } = useFinanceCredit(creditId);
  const { data: customer } = useCustomer(credit?.customer?.id ?? 0);
  const { data: invoiceDetail } = usePreInvoice(credit?.invoice?.id ?? 0);
  const { data: reasons = [] } = useCreditRejectionReasons();
  const { approve, reject } = useFinanceCreditMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageFinanceCredits(permissions);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [approveError, setApproveError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!credit) return null;

  const item = invoiceDetail?.items?.[0] ?? credit.invoice?.items?.[0];
  const bundle = item?.bundle;
  const signedDocumentUrl =
    credit.signed_document?.url ?? credit.signed_document_url;
  const customerName =
    customer?.legal_name ?? credit.customer?.legal_name ?? "—";
  const nationalId =
    customer?.national_id ?? credit.customer?.national_id ?? "—";
  const address =
    customer?.addresses?.[0]?.address_detail ??
    credit.customer?.addresses?.[0]?.address_detail ??
    "—";
  const phone =
    customer?.addresses?.[0]?.phone_number ??
    credit.customer?.addresses?.[0]?.phone_number ??
    "—";
  const remaining = invoiceDetail
    ? creditRemainingAmount(invoiceDetail)
    : null;

  const handleApprove = (approvedAmount: number) => {
    setApproveError(null);
    approve.mutate(
      { creditId, payload: { approved_amount: approvedAmount } },
      {
        onSuccess: (updated) => {
          toast.success("اعتبار تایید شد.");
          setGeneratedCode(
            updated.credit_code ?? credit.credit_code ?? null
          );
        },
        onError: (error) => {
          const fieldErrors = getApiFieldErrors(error);
          setApproveError(fieldErrors.approved_amount ?? null);
          toast.error(
            getApiErrorMessage(error, "تایید اعتبار ناموفق بود.")
          );
        },
      }
    );
  };

  const handleReject = (reasonId: number, notes: string) => {
    reject.mutate(
      {
        creditId,
        payload: {
          rejection_reason_id: reasonId,
          rejection_notes: notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("درخواست اعتبار رد شد.");
          setRejectOpen(false);
          router.push("/dashboard/finance/credits");
        },
        onError: (error) =>
          toast.error(
            getApiErrorMessage(error, "رد درخواست اعتبار ناموفق بود.")
          ),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="border-b border-gray-200 pb-5">
        <h1 className="text-right text-xl font-bold text-gray-900">
          تایید درخواست اعتبار
        </h1>
      </div>

      <div className="flex flex-col gap-5 rounded-xl border border-gray-200 p-6">
        {/* Product info */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 bg-[#f8f9fa] p-4 md:flex-row md:items-start">
          <Button
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() =>
              credit.invoice?.id &&
              router.push(
                `/dashboard/pre-invoices/${credit.invoice.id}/document`
              )
            }
          >
            جزییات بیشتر
          </Button>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <h3 className="mb-1 text-base font-bold">
                مشخصات کالا (خوانده‌شده از شناسنامه محصول)
              </h3>
              <div className="mb-2 text-sm font-bold text-gray-800">
                {bundle?.name ?? "—"}
              </div>
              <div className="text-xs text-gray-600">
                {bundle?.description ?? "—"}
              </div>
            </div>
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white text-gray-400">
              {bundle?.featured_image ? (
                <MediaImage
                  src={bundle.featured_image}
                  alt={bundle.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <ImageIcon className="h-6 w-6" />
              )}
            </div>
          </div>
        </div>

        {/* Company info */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 bg-[#f8f9fa] p-4 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#aeb5bd] text-white">
              <ImageIcon className="h-6 w-6" />
            </div>
            <div className="text-right">
              <h4 className="mb-1 text-sm font-bold text-gray-900">
                {customerName}
              </h4>
              <div className="text-xs text-gray-600">
                شناسه ملی:{" "}
                <span className="font-mono font-medium text-gray-800" dir="ltr">
                  {nationalId}
                </span>
              </div>
              <div className="mt-1 text-xs text-gray-600">
                تلفن:{" "}
                <span className="font-mono font-medium text-gray-800" dir="ltr">
                  {phone}
                </span>
              </div>
              <div className="mt-1 text-xs text-gray-600">{address}</div>
            </div>
          </div>
        </div>

        {/* Documents */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 p-3">
            <div className="flex flex-col gap-0.5 text-right">
              <span className="text-xs font-bold text-gray-800">
                فاکتور سفارش
              </span>
              <span className="font-mono text-[10px] text-gray-500" dir="ltr">
                {credit.invoice?.number ??
                  credit.invoice?.pre_invoice_code ??
                  "—"}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 text-[11px] font-bold"
              onClick={() =>
                credit.invoice?.id &&
                router.push(
                  `/dashboard/pre-invoices/${credit.invoice.id}/document`
                )
              }
            >
              مشاهده فاکتور
            </Button>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 p-3">
            <div className="flex flex-col gap-0.5 text-right">
              <span className="text-xs font-bold text-gray-800">
                فرم تایید مشتری
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 text-[11px] font-bold"
              disabled={!signedDocumentUrl}
              onClick={() =>
                signedDocumentUrl &&
                window.open(
                  resolveMediaUrl(signedDocumentUrl),
                  "_blank",
                  "noopener,noreferrer"
                )
              }
            >
              مشاهده
            </Button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <InfoTile
            label="مبلغ درخواست شده از واحد فروش"
            value={`${formatPrice(credit.requested_amount)} ریال`}
            className="flex-row items-center justify-between rounded-lg border border-gray-200 bg-white p-4 text-right"
          />
          <InfoTile
            label="تاریخ سررسید اعتبار"
            value={credit.due_date}
            className="flex-row items-center justify-between rounded-lg border border-gray-200 bg-white p-4 text-right"
          />
        </div>

        {credit.status === "signed_document_uploaded" && canManage ? (
          <ApprovalForm
            key={credit.id}
            credit={credit}
            onApprove={handleApprove}
            onReject={() => setRejectOpen(true)}
            isApproving={approve.isPending}
            error={approveError}
            maxAmount={remaining}
            onAmountChange={() => setApproveError(null)}
          />
        ) : (
          <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-[#f8f9fa] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-700">
                وضعیت درخواست
              </span>
              <CreditStatusBadge
                status={credit.status}
                label={credit.status_label}
              />
            </div>
            {credit.approved_amount != null && (
              <div className="flex items-center justify-between text-xs text-gray-700">
                <span>مبلغ تاییدشده</span>
                <span className="font-semibold text-gray-900">
                  {formatPrice(credit.approved_amount)} ریال
                </span>
              </div>
            )}
            {credit.credit_code && (
              <div className="flex items-center justify-between text-xs text-gray-700">
                <span>کد اعتبار</span>
                <span className="font-mono font-semibold text-gray-900" dir="ltr">
                  {credit.credit_code}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      <RejectionModal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        reasons={reasons}
        onSubmit={handleReject}
        isLoading={reject.isPending}
        title="رد درخواست اعتبار"
      />

      <CreditGeneratedCodeModal
        code={generatedCode}
        onClose={() => setGeneratedCode(null)}
      />
    </div>
  );
}
