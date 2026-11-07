// features/credits/components/credit-status-badge.tsx
import { Badge } from "@/components/ui/badge";
import {
  CREDIT_STATUS_LABELS,
  type CreditStatus,
} from "../types";

const STATUS_TONE: Record<
  CreditStatus,
  "amber" | "blue" | "green" | "red" | "gray"
> = {
  requested: "amber",
  customer_confirmed: "blue",
  signed_document_uploaded: "blue",
  approved: "green",
  rejected: "red",
  consumed: "green",
  paid: "green",
  cancelled: "gray",
};

interface CreditStatusBadgeProps {
  status: CreditStatus;
  label?: string;
  className?: string;
}

export function CreditStatusBadge({
  status,
  label,
  className,
}: CreditStatusBadgeProps) {
  return (
    <Badge
      tone={STATUS_TONE[status] ?? "gray"}
      className={className}
    >
      {label || CREDIT_STATUS_LABELS[status] || status}
    </Badge>
  );
}
