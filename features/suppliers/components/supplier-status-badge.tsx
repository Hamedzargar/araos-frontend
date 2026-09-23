import { Badge } from "@/components/ui/badge";
import { SupplierStatus } from "../types/supplier.types";

export const SUPPLIER_STATUS_LABELS: Record<SupplierStatus, string> = {
  pending_approval: "در انتظار تأیید",
  approved: "تأیید شده",
  rejected: "رد شده",
};

const SUPPLIER_STATUS_TONES: Record<SupplierStatus, "amber" | "green" | "red"> = {
  pending_approval: "amber",
  approved: "green",
  rejected: "red",
};

export function SupplierStatusBadge({ status }: { status?: SupplierStatus | null }) {
  if (!status) return <span className="text-gray-400">—</span>;
  return (
    <Badge tone={SUPPLIER_STATUS_TONES[status]}>{SUPPLIER_STATUS_LABELS[status]}</Badge>
  );
}