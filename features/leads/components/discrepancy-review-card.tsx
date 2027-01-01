"use client";

import { AlertTriangle } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { getApiErrorMessage } from "@/lib/api-error";
import { useLeadMutations } from "../hooks/use-leads";
import { isDiscrepancyConfirmed } from "../lib/discrepancy";
import type { Lead } from "../types";

/**
 * sady: کارت بررسی مغایرت اطلاعات Funnel 3 در بالای صفحه جزئیات لید.
 * فقط نقش تیم لید مارکتینگ (و superadmin) می‌تواند تأیید/رد کند.
 * ویرایش اطلاعات مشتری از این بخش برای هیچ نقشی مجاز نیست.
 */
export function DiscrepancyReviewCard({ lead }: { lead: Lead }) {
  const { reviewDiscrepancy } = useLeadMutations();

  // sady: پس از تأیید مغایرت، بخش بررسی/نمایش مغایرت به‌طور کامل مخفی می‌شود
  const shouldShow =
    (lead.information_discrepancy ?? false) && !isDiscrepancyConfirmed(lead);

  if (!shouldShow) return null;

  const handleReview = (confirmed: boolean) => {
    reviewDiscrepancy.mutate(
      { id: lead.id, confirmed },
      {
        onSuccess: () => {
          if (confirmed) {
            toast.success("مغایرت تأیید شد");
          } else {
            toast.success("مغایرت تأیید نشد و حذف شد");
          }
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "خطا در ثبت پاسخ مغایرت")),
      }
    );
  };

  return (
    <SectionCard
      title={
        <span className="inline-flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          بررسی مغایرت اطلاعات
        </span>
      }
    >
      <div className="space-y-4">
        {lead.information_discrepancy_notes && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span className="font-medium">مغایرت ثبت‌شده: </span>
            {lead.information_discrepancy_notes}
          </div>
        )}

        {lead.can_review_discrepancy ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-gray-900">
              آیا مغایرت را تأیید می‌کنی؟
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="primary"
                className="min-w-20 px-6"
                onClick={() => handleReview(true)}
                disabled={reviewDiscrepancy.isPending}
              >
                بله
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-w-20 border-red-200 px-6 text-red-600"
                onClick={() => handleReview(false)}
                disabled={reviewDiscrepancy.isPending}
              >
                خیر
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-gray-500">
            در انتظار بررسی توسط تیم لید مارکتینگ
          </p>
        )}
      </div>
    </SectionCard>
  );
}
