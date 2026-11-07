// features/supply-order-finance/components/supply-payment-request-status-badge.tsx
import { Badge } from "@/components/ui/badge";
import {
  SUPPLY_PAYMENT_REQUEST_STATUS_LABELS,
  type SupplyPaymentRequestStatus,
} from "../types";

const TONE: Record<
  SupplyPaymentRequestStatus,
  "amber" | "green" | "red" | "gray"
> = {
  pending: "amber",
  approved: "green",
  rejected: "red",
  not_required: "gray",
};

export function SupplyPaymentRequestStatusBadge({
  status,
  label,
  className,
}: {
  status: SupplyPaymentRequestStatus;
  label?: string;
  className?: string;
}) {
  return (
    <Badge tone={TONE[status] ?? "gray"} className={className}>
      {label || SUPPLY_PAYMENT_REQUEST_STATUS_LABELS[status] || status}
    </Badge>
  );
}
