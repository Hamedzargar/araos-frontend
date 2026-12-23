"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ProductSpecsCard } from "@/components/ui/product-specs-card";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import {
  useInquiry,
  useInquiryMutations,
  useInquiryRejectionReasons,
} from "../hooks/use-inquiries";
import {
  APPROVABLE_INQUIRY_STATUSES,
  REJECTABLE_INQUIRY_STATUSES,
  isSupplierApprovable,
} from "../types";
import { StepBanner } from "./step-banner";
import { ProductDetailsDrawer } from "./product-details-drawer";
import { ReviewPricingCard } from "./review-pricing-card";
import { PendingBanner } from "./pending-banner";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

/**
 * Step 3 — تایید قیمت کالا. Read-only pricing cards with an approval radio;
 * تایید [نام تامین‌کننده] approves the selected supplier, رد کردن همه rejects
 * the whole inquiry (polymorphic rejection reasons, same flow as suppliers).
 */
export function ReviewPricingPage({ inquiryId }: { inquiryId: number }) {
  const router = useRouter();
  const { data: inquiry, isLoading } = useInquiry(inquiryId);
  const { approveSupplier, rejectAllSuppliers } = useInquiryMutations();
  const { data: reasons } = useInquiryRejectionReasons();

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);

  // Keep the chosen (primary) supplier selected on load/reload. Manual
  // selections are preserved until the backend's primary supplier changes.
  const primarySupplierId =
    inquiry?.inquiry_suppliers?.find((supplier) => supplier.is_primary)?.id ??
    null;
  const [prevPrimaryId, setPrevPrimaryId] = useState<number | null>(null);

  if (primarySupplierId !== prevPrimaryId) {
    setPrevPrimaryId(primarySupplierId);
    setSelectedId(primarySupplierId);
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!inquiry) return null;

  const suppliers = inquiry.inquiry_suppliers ?? [];
  const selected = suppliers.find((s) => s.id === selectedId);
  const selectedApprovable = selected ? isSupplierApprovable(selected) : false;
  const canAct =
    inquiry.checklist?.steps.find((step) => step.key === "approval")
      ?.can_act !== false;
  const canApprove = canAct && APPROVABLE_INQUIRY_STATUSES.includes(inquiry.status);
  const canReject = canAct && REJECTABLE_INQUIRY_STATUSES.includes(inquiry.status);

  const handleApprove = () => {
    if (!selectedId) return;
    const wasApproved = inquiry.status === "approved";
    approveSupplier.mutate(
      { id: inquiryId, supplierId: selectedId },
      {
        onSuccess: () => {
          toast.success("قیمت تایید شد");
          // Re-approving while already approved switches the primary supplier;
          // stay on the page so the updated indicator is visible.
          if (!wasApproved) router.push(`/dashboard/inquiries/${inquiryId}`);
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      }
    );
  };

  const handleRejectAll = (reasonId: number, notes: string) => {
    rejectAllSuppliers.mutate(
      {
        id: inquiryId,
        payload: { rejection_reason_id: reasonId, rejection_notes: notes || undefined },
      },
      {
        onSuccess: () => {
          toast.success("همه تامین‌کننده‌ها رد شدند");
          setRejectOpen(false);
          router.push(`/dashboard/inquiries/${inquiryId}`);
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      <StepBanner title="تایید قیمت کالا" />

      <PageHeader
        title="تایید قیمت کالا"
        description="قیمت پیشنهادی تامین‌کننده‌ها را بررسی کنید و تامین‌کننده برنده را تایید یا همه را رد کنید."
      />

      {inquiry.status === "pending" && <PendingBanner />}

      {!canAct && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          شما مجاز به انجام این مرحله نیستید.
        </div>
      )}

      {inquiry.status === "rejected" && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">این قیمت‌گذاری خرید رد شده است</p>
          {suppliers
            .filter((s) => s.rejection_reason_title || s.rejection_notes)
            .map((s) => (
              <div key={s.id} className="mt-2 space-y-1">
                <p className="text-xs font-medium text-red-700">
                  {s.supplier?.name ?? `تامین‌کننده #${s.supplier_id}`}
                  {s.rejection_reason_title ? ` — ${s.rejection_reason_title}` : ""}
                </p>
                {s.rejection_notes && (
                  <p className="text-xs text-red-600">{s.rejection_notes}</p>
                )}
              </div>
            ))}
          <p className="mt-2 text-xs text-red-700">
            برای ویرایش قیمت‌گذاری خرید و ارسال مجدد، به مرحله قیمت‌گذاری خرید مراجعه کنید.
          </p>
        </div>
      )}

      <ProductSpecsCard
        product={inquiry.product ?? null}
        onDetailsClick={() => setDetailsOpen(true)}
      />

      {suppliers.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
          تامین‌کننده‌ای برای تایید وجود ندارد.
        </p>
      ) : (
        <div className="space-y-4">
          {suppliers.map((s) => (
            <ReviewPricingCard
              key={s.id}
              inquirySupplier={s}
              productId={inquiry.product_id}
              productName={inquiry.product?.name}
              selectable={canApprove}
              selectDisabled={!isSupplierApprovable(s)}
              selected={selectedId === s.id}
              onSelect={(checked) => setSelectedId(checked ? s.id : null)}
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-end gap-3">
        {!canApprove && (
          <p className="text-xs text-gray-500">
            تایید فقط در مراحل «قیمت‌گذاری خرید»، «بازبینی»، «نیازمند اقدام» یا «تأییدشده»
            ممکن است.
          </p>
        )}
        <Button
          type="button"
          variant="ghost"
          className="border border-red-200 bg-white text-red-600"
          disabled={!canReject || rejectAllSuppliers.isPending}
          onClick={() => setRejectOpen(true)}
        >
          رد کردن همه
        </Button>
        <Button
          type="button"
          variant="primary"
          disabled={
            !canApprove ||
            !selectedId ||
            !selectedApprovable ||
            approveSupplier.isPending
          }
          onClick={handleApprove}
        >
          {approveSupplier.isPending
            ? "در حال تایید..."
            : `تایید ${selected?.supplier?.name ?? ""}`}
        </Button>
      </div>

      <RejectionModal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="رد کردن تامین‌کننده‌ها"
        reasons={reasons ?? []}
        onSubmit={handleRejectAll}
        isLoading={rejectAllSuppliers.isPending}
      />

      <ProductDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        product={inquiry.product ?? null}
      />
    </div>
  );
}