"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ProductSpecsCard } from "@/components/ui/product-specs-card";
import { Stepper } from "@/components/ui/stepper";
import { useInquiry } from "../hooks/use-inquiries";
import { isPricingStepComplete } from "../types";
import { StepBanner } from "./step-banner";
import { ProductDetailsDrawer } from "./product-details-drawer";
import { PricingCard, PricingCardHandle } from "./pricing-card";
import { ReviewPricingCard } from "./review-pricing-card";
import { PendingBanner } from "./pending-banner";

const PRICING_STEPS = [
  { key: "edit", label: "اطلاعات و شرایط تامین" },
  { key: "review", label: "بررسی شرایط تامین" },
] as const;

/**
 * Step 2 — قیمت‌گذاری کالا. Supplier pricing is editable in ANY status
 * (backend contract: "save pricing anytime"). The pricing → review transition
 * is automatic: once every assigned supplier is resolved (quote or
 * can_supply=false) and at least one can supply, the backend advances the
 * inquiry. There is no manual "finalize" action.
 */
export function PricingPage({ inquiryId }: { inquiryId: number }) {
  const router = useRouter();
  const { data: inquiry, isLoading } = useInquiry(inquiryId);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [tab, setTab] = useState<"edit" | "review">("edit");
  const [isSavingAll, setIsSavingAll] = useState(false);
  const cardRefs = useRef<Map<number, PricingCardHandle>>(new Map());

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
  const canAct =
    inquiry.checklist?.steps.find((step) => step.key === "pricing")
      ?.can_act !== false;

  // Persist every card that has unsaved edits before moving to the preview.
  const handleNext = async () => {
    setIsSavingAll(true);
    try {
      const results = await Promise.all(
        suppliers.map(
          (s) =>
            cardRefs.current.get(s.id)?.saveIfDirty() ??
            Promise.resolve({ ok: true, saved: false })
        )
      );
      if (!results.every((r) => r.ok)) return;
      if (results.some((r) => r.saved)) toast.success("تغییرات ذخیره شد");
      setTab("review");
    } finally {
      setIsSavingAll(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <StepBanner title="قیمت‌گذاری کالا" />

      <PageHeader
        title="اطلاعات و شرایط تامین"
        description="امکان تامین، قیمت خرید، بازه‌های تعداد، زمان آماده‌سازی و اعتبار قیمت هر تامین‌کننده را ثبت کنید."
      />

      {inquiry.status === "pending" && <PendingBanner />}

      {!canAct && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          شما مجاز به انجام این مرحله نیستید.
        </div>
      )}

      {inquiry.status === "rejected" && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          این قیمت‌گذاری خرید رد شده است — قیمت‌گذاری خرید را ویرایش کنید؛ انتقال به مرحله بازبینی
          خودکار انجام می‌شود.
        </div>
      )}

      <Stepper steps={PRICING_STEPS} current={tab === "edit" ? 0 : 1} />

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
              ref={(el) => {
                if (el) cardRefs.current.set(s.id, el);
                else cardRefs.current.delete(s.id);
              }}
              inquirySupplier={s}
              productUom={productUom}
              disabled={!canAct}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {suppliers.map((s) => (
            <ReviewPricingCard
              key={s.id}
              inquirySupplier={s}
              productId={inquiry.product_id}
              productName={inquiry.product?.name}
            />
          ))}
        </div>
      )}

      {suppliers.length > 0 && !pricingComplete && (
        <p className="text-xs text-gray-500">
          برای انتقال خودکار به مرحله «بازبینی»، پاسخ همه تامین‌کننده‌ها را ذخیره کنید و
          حداقل یک تامین‌کننده امکان تامین داشته باشد.
        </p>
      )}

      {suppliers.length > 0 && (
        <div className="flex justify-end">
          {tab === "edit" ? (
            <Button variant="primary" onClick={handleNext} disabled={!canAct || isSavingAll}>
              {isSavingAll ? (
                "در حال ذخیره..."
              ) : (
                <>
                  بعدی
                  <ChevronLeft className="h-4 w-4" />
                </>
              )}
            </Button>
          ) : (
            <Button
              variant="primary"
              disabled={!canAct}
              onClick={() => router.push(`/dashboard/inquiries/${inquiryId}`)}
            >
              ثبت نهایی
            </Button>
          )}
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
