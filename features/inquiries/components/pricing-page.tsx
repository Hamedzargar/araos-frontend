"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { useInquiry } from "../hooks/use-inquiries";
import { isPricingStepComplete } from "../types";
import { StepBanner } from "./step-banner";
import { ProductSpecsCard } from "./product-specs-card";
import { ProductDetailsDrawer } from "./product-details-drawer";
import { PricingCard } from "./pricing-card";
import { ReviewPricingCard } from "./review-pricing-card";
import { PendingBanner } from "./pending-banner";

/**
 * Step 2 — قیمت‌گذاری کالا. Supplier pricing is editable in ANY status
 * (backend contract: "save pricing anytime"). The pricing → review transition
 * is automatic: once every assigned supplier is resolved (quote or
 * can_supply=false) and at least one can supply, the backend advances the
 * inquiry. There is no manual "finalize" action.
 */
export function PricingPage({ inquiryId }: { inquiryId: number }) {
  const { data: inquiry, isLoading } = useInquiry(inquiryId);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [tab, setTab] = useState<"edit" | "review">("edit");

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!inquiry) return null;

  const suppliers = inquiry.inquiry_suppliers ?? [];
  const pricingComplete = isPricingStepComplete(suppliers);
  const productUom = inquiry.product?.unit_of_measure;

  return (
    <div className="w-full space-y-6">
      <StepBanner title="قیمت‌گذاری کالا" />

      <PageHeader
        title="اطلاعات و شرایط تامین"
        description="امکان تامین، قیمت خرید، بازه‌های تعداد، زمان آماده‌سازی و اعتبار قیمت هر تامین‌کننده را ثبت کنید."
      />

      {inquiry.status === "pending" && <PendingBanner />}

      {inquiry.status === "rejected" && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          این استعلام رد شده است — قیمت‌گذاری را ویرایش کنید؛ انتقال به مرحله بازبینی
          خودکار انجام می‌شود.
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

      {suppliers.length > 0 && !pricingComplete && (
        <p className="text-xs text-gray-500">
          برای انتقال خودکار به مرحله «بازبینی»، پاسخ همه تامین‌کننده‌ها را ذخیره کنید و
          حداقل یک تامین‌کننده امکان تامین داشته باشد.
        </p>
      )}

      <ProductDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        product={inquiry.product ?? null}
      />
    </div>
  );
}
