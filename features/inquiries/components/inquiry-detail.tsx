"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ban, Check, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useInquiry, useInquiryMutations } from "../hooks/use-inquiries";
import {
  EMPTY_CHECKLIST,
  INQUIRY_STEPS,
  INQUIRY_STEP_ROUTES,
  InquiryChecklistStepStatus,
  InquiryStatus,
} from "../types";
import { InquiryStatusBadge } from "./inquiry-status-badge";
import { ProductSpecsCard } from "./product-specs-card";
import { ProductDetailsDrawer } from "./product-details-drawer";
import { PendingBanner } from "./pending-banner";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

const CANCELLABLE_STATUSES: InquiryStatus[] = [
  "supplier_assignment",
  "pricing",
  "pending",
];

const STEP_STATUS_META: Record<
  InquiryChecklistStepStatus,
  { tone: "amber" | "green" | "red" | "gray" | "blue"; label: string }
> = {
  done: { tone: "green", label: "انجام شده" },
  current: { tone: "blue", label: "در جریان" },
  pending: { tone: "gray", label: "در انتظار" },
  rejected: { tone: "red", label: "رد شده" },
};

/**
 * Inquiry detail — product identity card + the ۳-مرحله خرید کالا checklist.
 * Each row opens its step page (تخصیص تامین‌کننده / قیمت‌گذاری / تایید قیمت).
 */
export function InquiryDetail({ inquiryId }: { inquiryId: number }) {
  const router = useRouter();
  const { cancelInquiry } = useInquiryMutations();
  const { data: inquiry, isLoading } = useInquiry(inquiryId);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const handleCancel = () => {
    if (confirm("آیا از لغو این استعلام اطمینان دارید؟")) {
      cancelInquiry.mutate(inquiryId, {
        onSuccess: () => {
          toast.success("استعلام لغو شد");
          router.push("/dashboard/inquiries");
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!inquiry) return null;

  const checklist = inquiry.checklist ?? EMPTY_CHECKLIST;
  const stepMeta = new Map(checklist.steps.map((s) => [s.key, s]));
  const rejectedSuppliers = (inquiry.inquiry_suppliers ?? []).filter(
    (s) => s.rejection_reason_title || s.rejection_notes
  );

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={`استعلام #${inquiry.id}`}
        description="جزئیات استعلام خرید کالا و مراحل تامین"
      >
        <InquiryStatusBadge status={inquiry.status} />
        {/* {CANCELLABLE_STATUSES.includes(inquiry.status) && (
          <Button
            type="button"
            variant="ghost"
            className="border border-red-200 bg-white text-red-600"
            onClick={handleCancel}
            disabled={cancelInquiry.isPending}
          >
            <Ban className="h-4 w-4" />
            لغو استعلام
          </Button>
        )} */}
      </PageHeader>

      {inquiry.status === "pending" && <PendingBanner />}

      <ProductSpecsCard
        product={inquiry.product ?? null}
        onDetailsClick={() => setDetailsOpen(true)}
      />

      {inquiry.status === "rejected" && rejectedSuppliers.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">دلیل رد استعلام</p>
          {rejectedSuppliers.map((s) => (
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
            برای ویرایش قیمت‌گذاری و ارسال مجدد، مرحله «تعیین قیمت کالا» را باز کنید.
          </p>
        </div>
      )}

      <div className="rounded-xl border border-gray-200">
        <div className="flex justify-end px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">
            چک‌لیست خرید کالا ({checklist.done} از {checklist.total} انجام شده)
          </h2>
        </div>

        <div className="space-y-3 px-4 py-3">
          {INQUIRY_STEPS.map((step) => {
            const meta = stepMeta.get(step.key);
            const done = meta?.done ?? false;
            const status = meta?.status ?? "pending";
            const statusMeta = STEP_STATUS_META[status];
            const href = `/dashboard/inquiries/${inquiry.id}/${INQUIRY_STEP_ROUTES[step.key]}`;
            return (
              <div
                key={step.key}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border px-3 py-3",
                  status === "current"
                    ? "border-main-400 bg-main-50"
                    : "border-gray-100"
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full",
                      done
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-400"
                    )}
                  >
                    {done ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-gray-300" />
                    )}
                  </span>
                  <div className="flex flex-col items-start gap-0.5">
                    <p className="text-sm font-medium text-gray-900">{step.title}</p>
                    <p className="text-xs text-gray-500">{step.description}</p>
                  </div>
                  <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    href={href}
                    className="inline-flex items-center rounded-lg border border-zinc-900 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-100"
                  >
                    {step.actionLabel}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ProductDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        product={inquiry.product ?? null}
      />
    </div>
  );
}