"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { useInquiry, useInquiryMutations } from "../hooks/use-inquiries";
import { StepBanner } from "./step-banner";
import { ProductSpecsCard } from "./product-specs-card";
import { ProductDetailsDrawer } from "./product-details-drawer";
import { PricingCard } from "./pricing-card";
import { ReviewPricingCard } from "./review-pricing-card";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

const FINALIZABLE_STATUSES = ["pricing", "rejected"];

/**
 * Step 2 — قیمت‌گذاری کالا. Supplier pricing is editable in ANY status
 * (backend contract: "save pricing anytime"); ثبت نهایی is only offered from
 * `pricing`/`rejected` and stays disabled until every assigned supplier has
 * saved its pricing (status = pricing_submitted).
 */
export function PricingPage({ inquiryId }: { inquiryId: number }) {
  const router = useRouter();
  const { data: inquiry, isLoading } = useInquiry(inquiryId);
  const { finalizePricing } = useInquiryMutations();

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [tab, setTab] = useState<"edit" | "review">("edit");

  const handleFinalize = () => {
    finalizePricing.mutate(inquiryId, {
      onSuccess: () => {
        toast.success("قیمت‌گذاری نهایی شد و به مرحله تایید قیمت منتقل شد");
        router.push(`/dashboard/inquiries/${inquiryId}`);
      },
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!inquiry) return null;

  const suppliers = inquiry.inquiry_suppliers ?? [];
  const allSubmitted =
    suppliers.length > 0 &&
    suppliers.every((s) => s.status === "pricing_submitted");
  const canFinalize = FINALIZABLE_STATUSES.includes(inquiry.status) && allSubmitted;
  const productUom = inquiry.product?.unit_of_measure;

  return (
    <div className="w-full space-y-6">
      <StepBanner title="قیمت‌گذاری کالا" />

      <PageHeader
        title="اطلاعات و شرایط تامین"
        description="امکان تامین، قیمت خرید، بازه‌های تعداد، زمان آماده‌سازی و اعتبار قیمت هر تامین‌کننده را ثبت کنید."
      />

      {inquiry.status === "rejected" && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          این استعلام رد شده است — قیمت‌گذاری را ویرایش کنید و دوباره ثبت نهایی کنید.
        </div>
      )}

      <div className="flex justify-end gap-3">
        {(["edit", "review"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              tab === key
                ? "bg-main-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            )}
          >
            {key === "edit" ? "اطلاعات و شرایط تامین" : "بررسی شرایط تامین"}
          </button>
        ))}
      </div>

      <ProductSpecsCard
        product={inquiry.product ?? null}
        onDetailsClick={() => setDetailsOpen(true)}
      />

      {suppliers.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
          هنوز تامین‌کننده‌ای برای این کالا تخصیص نشده است.
        </p>
      ) : tab === "edit" ? (
        <div className="space-y-4 bg-gray-100 px-4 py-4 rounded-xl">
          {suppliers.map((s) => (
            <PricingCard
              key={s.id}
              inquirySupplier={s}
              productUom={productUom}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {suppliers.map((s) => (
            <ReviewPricingCard key={s.id} inquirySupplier={s} />
          ))}
        </div>
      )}

      {FINALIZABLE_STATUSES.includes(inquiry.status) && (
        <div className="flex items-center justify-end gap-3">
          {!allSubmitted && suppliers.length > 0 && (
            <p className="text-xs text-gray-500">
              برای ثبت نهایی، پاسخ همه تامین‌کننده‌ها را ذخیره کنید.
            </p>
          )}
          <Button
            type="button"
            variant="primary"
            onClick={handleFinalize}
            disabled={finalizePricing.isPending || !canFinalize}
          >
            {finalizePricing.isPending ? "در حال ثبت..." : "ثبت نهایی"}
          </Button>
        </div>
      )}

      <ProductDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        product={inquiry.product ?? null}
      />
    </div>
  );
}