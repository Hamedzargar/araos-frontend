// features/credits/components/credit-details-modal.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/ui/info-row";
import { Modal } from "@/components/ui/modal";
import { resolveMediaUrl } from "@/features/media/services/media.service";
import { formatPrice } from "@/lib/utils";
import type { Credit } from "../types";
import { CreditStatusBadge } from "./credit-status-badge";

interface CreditDetailsModalProps {
  credit: Credit | null;
  onClose: () => void;
}

export function CreditDetailsModal({
  credit,
  onClose,
}: CreditDetailsModalProps) {
  return (
    <Modal
      open={!!credit}
      onClose={onClose}
      title="جزییات درخواست اعتبار"
      size="lg"
    >
      {credit && (
        <div className="flex flex-col gap-1">
          <InfoRow
            label="وضعیت"
            value={
              <CreditStatusBadge
                status={credit.status}
                label={credit.status_label}
              />
            }
          />
          <InfoRow
            label="مبلغ درخواستی"
            value={`${formatPrice(credit.requested_amount)} تومان`}
          />
          <InfoRow
            label="مبلغ تایید شده"
            value={
              credit.approved_amount != null
                ? `${formatPrice(credit.approved_amount)} تومان`
                : "—"
            }
          />
          <InfoRow label="تاریخ سررسید" value={credit.due_date} />
          <InfoRow
            label="کد اعتبار"
            value={
              credit.credit_code ? (
                <span className="font-mono" dir="ltr">
                  {credit.credit_code}
                </span>
              ) : (
                "—"
              )
            }
          />
          <InfoRow
            label="نام تاییدکننده"
            value={credit.customer_name ?? "—"}
          />
          <InfoRow
            label="شماره همراه"
            value={
              credit.customer_phone ? (
                <span className="font-mono" dir="ltr">
                  {credit.customer_phone}
                </span>
              ) : (
                "—"
              )
            }
          />
          <InfoRow
            label="یادداشت فروش"
            value={credit.sale_note ?? "—"}
          />
          <InfoRow
            label="فرم امضا شده"
            value={
              credit.signed_document_url ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    window.open(
                      resolveMediaUrl(credit.signed_document_url),
                      "_blank",
                      "noopener,noreferrer"
                    )
                  }
                >
                  مشاهده
                </Button>
              ) : (
                <Badge tone="gray">بارگذاری نشده</Badge>
              )
            }
          />
          <InfoRow label="تاریخ ثبت" value={credit.created_at} />
          <InfoRow
            label="تاریخ تایید مشتری"
            value={credit.customer_confirmed_at ?? "—"}
          />
          <InfoRow
            label="تاریخ بارگذاری فرم"
            value={credit.document_uploaded_at ?? "—"}
          />
          <InfoRow
            label="تاریخ تایید مالی"
            value={credit.approved_at ?? "—"}
          />
          <InfoRow
            label="تاریخ مصرف"
            value={credit.consumed_at ?? "—"}
          />
          <InfoRow label="تاریخ پرداخت" value={credit.paid_at ?? "—"} />
        </div>
      )}
    </Modal>
  );
}
