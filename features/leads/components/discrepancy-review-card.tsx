"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Pencil } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { getApiErrorMessage } from "@/lib/api-error";
import { useLeadMutations } from "../hooks/use-leads";
import type { Lead } from "../types";
import { DiscrepancyCustomerEditModal } from "./discrepancy-customer-edit-modal";

/**
 * sady: کارت بررسی مغایرت اطلاعات Funnel 3 در بالای صفحه جزئیات لید.
 * فقط نقش تیم لید مارکتینگ (و superadmin) می‌تواند تأیید/رد کند و پس از تأیید
 * اطلاعات مشتری را اصلاح کند.
 */
export function DiscrepancyReviewCard({ lead }: { lead: Lead }) {
  const { reviewDiscrepancy } = useLeadMutations();
  const [editOpen, setEditOpen] = useState(false);

  const isConfirmed =
    lead.information_discrepancy_status === "confirmed";
  // sady: بررسی مغایرت در همه مراحل/فانل‌ها (از جمله استخر سرد) نمایش داده می‌شود
  const shouldShow =
    (lead.information_discrepancy ?? false) || isConfirmed;

  if (!shouldShow) return null;

  const handleReview = (confirmed: boolean) => {
    reviewDiscrepancy.mutate(
      { id: lead.id, confirmed },
      {
        onSuccess: () => {
          if (confirmed) {
            toast.success("مغایرت تأیید شد");
            setEditOpen(true);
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
    <>
      <SectionCard
        title={
          <span className="inline-flex items-center gap-2">
            {isConfirmed ? (
              <CheckCircle2 className="h-4 w-4 text-red-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            )}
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

          {isConfirmed ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="red">مغایرت تأیید شد</Badge>
                {lead.information_discrepancy_reviewed_at && (
                  <span className="text-xs text-gray-500">
                    تأیید در: {lead.information_discrepancy_reviewed_at}
                  </span>
                )}
                {lead.information_discrepancy_corrected_at && (
                  <span className="text-xs text-gray-500">
                    آخرین اصلاح: {lead.information_discrepancy_corrected_at}
                  </span>
                )}
              </div>
              {lead.can_edit_discrepancy_customer && (
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setEditOpen(true)}
                >
                  <Pencil className="h-4 w-4" />
                  ویرایش اطلاعات مشتری
                </Button>
              )}
            </div>
          ) : lead.can_review_discrepancy ? (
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

      <DiscrepancyCustomerEditModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        lead={lead}
      />
    </>
  );
}
