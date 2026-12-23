"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ban, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checklist } from "@/components/ui/checklist";
import { ProductSpecsCard } from "@/components/ui/product-specs-card";
import {
  canManageSupplyRole,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useInquiry, useInquiryMutations } from "../hooks/use-inquiries";
import {
  EMPTY_CHECKLIST,
  INQUIRY_STEPS,
  INQUIRY_STEP_ROUTES,
  InquiryStatus,
} from "../types";
import { InquiryStatusBadge } from "./inquiry-status-badge";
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

const ACTIVITY_TONES: Record<string, "blue" | "green" | "amber"> = {
  supplier_added: "blue",
  quote_submitted: "green",
  quote_updated: "amber",
};

/**
 * Inquiry detail — product identity card + the ۳-مرحله خرید کالا checklist.
 * Each row opens its step page (تخصیص تامین‌کننده / قیمت‌گذاری / تایید قیمت).
 */
export function InquiryDetail({ inquiryId }: { inquiryId: number }) {
  const router = useRouter();
  const { cancelInquiry } = useInquiryMutations();
  const { data: inquiry, isLoading } = useInquiry(inquiryId);
  const { data: permissions } = usePermissions();
  const canCancel = canManageSupplyRole(permissions);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const handleCancel = () => {
    if (confirm("آیا از لغو این قیمت‌گذاری خرید اطمینان دارید؟")) {
      cancelInquiry.mutate(inquiryId, {
        onSuccess: () => {
          toast.success("قیمت‌گذاری خرید لغو شد");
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
        title={`قیمت‌گذاری خرید #${inquiry.id}`}
        description="جزئیات قیمت‌گذاری خرید کالا و مراحل تامین"
      >
        <InquiryStatusBadge status={inquiry.status} />
        {canCancel && CANCELLABLE_STATUSES.includes(inquiry.status) && (
          <Button
            type="button"
            variant="ghost"
            className="border border-red-200 bg-white text-red-600"
            onClick={handleCancel}
            disabled={cancelInquiry.isPending}
          >
            <Ban className="h-4 w-4" />
            لغو قیمت‌گذاری خرید
          </Button>
        )}
      </PageHeader>

      {inquiry.status === "pending" && <PendingBanner />}

      <ProductSpecsCard
        product={inquiry.product ?? null}
        onDetailsClick={() => setDetailsOpen(true)}
      />

      {inquiry.status === "rejected" && rejectedSuppliers.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">دلیل رد قیمت‌گذاری خرید</p>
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
            برای ویرایش قیمت‌گذاری خرید و ارسال مجدد، مرحله «تعیین قیمت کالا» را باز کنید.
          </p>
        </div>
      )}

      <Checklist
        title="چک‌لیست خرید کالا"
        titleFirst
        done={checklist.done}
        total={checklist.total}
        headerAction={
          inquiry.last_activity ? (
            <Badge
              tone={ACTIVITY_TONES[inquiry.last_activity.code] ?? "blue"}
            >
              {inquiry.last_activity.message}
              <span className="mr-1.5 text-[10px] opacity-70">
                {inquiry.last_activity.at}
              </span>
            </Badge>
          ) : undefined
        }
        steps={INQUIRY_STEPS.map((step) => {
          const meta = stepMeta.get(step.key);
          const canAct = meta?.can_act !== false;
          return {
            key: step.key,
            title: step.title,
            description: step.description,
            done: meta?.done ?? false,
            status: meta?.status ?? "pending",
            disabled: !canAct,
            action: canAct ? (
              <Link
                href={`/dashboard/inquiries/${inquiry.id}/${INQUIRY_STEP_ROUTES[step.key]}`}
                className="inline-flex items-center rounded-lg border border-zinc-900 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-100"
              >
                {step.actionLabel}
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex cursor-not-allowed items-center rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-400"
              >
                {step.actionLabel}
              </button>
            ),
          };
        })}
      />

      <ProductDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        product={inquiry.product ?? null}
      />
    </div>
  );
}