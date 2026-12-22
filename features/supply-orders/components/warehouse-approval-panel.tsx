"use client";

// features/supply-orders/components/warehouse-approval-panel.tsx
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { ApprovalQuantities } from "@/components/ui/approval-quantities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { SectionCard } from "@/components/ui/section-card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import {
  canManageWarehouse,
  hasPermission,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useWarehouseUsers } from "@/features/warehouses/hooks/use-warehouses";
import {
  createApprovalState,
  type ApprovalState,
} from "@/lib/approval-quantities";
import {
  useSupplyOrder,
  useSupplyOrderMutations,
} from "../hooks/use-supply-orders";
import { useSupplyOrderFreeze } from "../hooks/use-supply-order-freeze";
import type { SupplyOrder, WarehouseStatus } from "../types";

const STATUS_OPTIONS = [
  { value: "accepted_with_issues", label: "تایید" },
  { value: "rejected", label: "رد" },
];

const WAREHOUSE_TONE: Record<WarehouseStatus, "green" | "amber" | "red"> = {
  accepted: "green",
  accepted_with_issues: "amber",
  rejected: "red",
};

/** Warehouse receipt operations: approve, mark missing/damaged, scraps, decide issue. */
export function WarehouseApprovalPanel({
  orderId,
  onDone,
}: {
  orderId: number;
  onDone?: () => void;
}) {
  const { data: order, isLoading } = useSupplyOrder(orderId);

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) return null;

  return (
    <WarehouseApprovalForm order={order} orderId={orderId} onDone={onDone} />
  );
}

function WarehouseApprovalForm({
  order,
  orderId,
  onDone,
}: {
  order: SupplyOrder;
  orderId: number;
  onDone?: () => void;
}) {
  const { warehouseApprove } = useSupplyOrderMutations();
  const { isFrozen } = useSupplyOrderFreeze(order);
  const { data: reasons } = useRejectionReasons("supply_order");
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const canManageAll = hasPermission(permissions, "warehouses.manage");
  const canManageOwn = hasPermission(permissions, "warehouses.manage.own");
  const needsAssignmentCheck = canManageOwn && !canManageAll;
  const { data: usersData, isLoading: usersLoading } = useWarehouseUsers(
    order.warehouse_id ?? 0,
    { per_page: 100 },
    needsAssignmentCheck && !!order.warehouse_id
  );
  const isAssigned =
    !needsAssignmentCheck ||
    (usersData?.data ?? []).some((user) => user.id === admin?.id);
  const canApprove = canManageWarehouse(permissions, isAssigned);
  const approveDisabled =
    warehouseApprove.isPending ||
    isFrozen ||
    !canApprove ||
    (needsAssignmentCheck && usersLoading);

  const orderedQty =
    order.component?.ordered_quantity ?? order.component?.quantity ?? null;

  const [status, setStatus] = useState<WarehouseStatus>(
    "accepted_with_issues"
  );
  const [approval, setApproval] = useState<ApprovalState>(() =>
    createApprovalState(orderedQty ?? 0)
  );
  const [reasonId, setReasonId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");

  const approved = Boolean(order.warehouse_status);
  const reasonOptions = (reasons ?? []).map((reason) => ({
    value: reason.id,
    label: reason.title,
  }));

  const handleApprove = () => {
    if (!canApprove) return;
    const hasIssues =
      Number(approval.missing) > 0 || Number(approval.damaged) > 0;
    const payloadStatus: WarehouseStatus =
      status === "accepted_with_issues" && !hasIssues
        ? "accepted"
        : status;
    const isRejected = payloadStatus === "rejected";

    warehouseApprove.mutate(
      {
        id: orderId,
        payload: {
          status: payloadStatus,
          accepted_quantity:
            !isRejected && approval.accepted
              ? Number(approval.accepted)
              : null,
          missing_quantity:
            !isRejected && approval.missing
              ? Number(approval.missing)
              : null,
          damaged_quantity:
            !isRejected && approval.damaged
              ? Number(approval.damaged)
              : null,
          rejection_reason_id: reasonId,
          notes: notes || null,
        },
      },
      {
        onSuccess: () => {
          toast.success("تایید انبار ثبت شد");
          onDone?.();
        },
        onError: () => toast.error("ثبت تایید انبار ناموفق بود"),
      }
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="text-right">
          <h2 className="text-base font-bold text-gray-900">تایید انبار</h2>
          <p className="text-xs text-gray-500">
            مقدار سفارش: {orderedQty ?? "—"} — تاریخ تحویل اعلامی:{" "}
            {order.promised_delivery_date ?? "—"}
          </p>
        </div>
        <Badge
          tone={
            order.warehouse_status
              ? WAREHOUSE_TONE[order.warehouse_status]
              : "gray"
          }
        >
          {order.warehouse_status_label ?? (approved ? "ثبت شده" : "در انتظار")}
        </Badge>
      </div>

      {!approved && !canApprove && (
        <Alert tone="warning" title="دسترسی فقط خواندنی">
          شما مجاز به تایید انبار این سفارش نیستید.
        </Alert>
      )}

      {!approved && canApprove && (
        <SectionCard contentClassName="flex flex-col gap-5 p-6">
          <SegmentedControl
            options={STATUS_OPTIONS}
            value={status}
            onChange={(value) => setStatus(value as WarehouseStatus)}
          />

          {status === "accepted_with_issues" && (
            <ApprovalQuantities
              total={orderedQty ?? 0}
              value={approval}
              onChange={setApproval}
            />
          )}

          {status === "rejected" && (
            <FormField label="دلیل رد">
              <Select
                instanceId="warehouse-reason"
                placeholder="انتخاب کنید..."
                options={reasonOptions}
                value={
                  reasonOptions.find((option) => option.value === reasonId) ??
                  null
                }
                onChange={(option) =>
                  setReasonId(option ? Number(option.value) : null)
                }
              />
            </FormField>
          )}

          <FormField label="توضیحات">
            <Textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </FormField>

          <div className="flex justify-end gap-2">
            <Button
              variant="default"
              onClick={handleApprove}
              disabled={approveDisabled}
            >
              {warehouseApprove.isPending ? "در حال ثبت..." : "ثبت تایید انبار"}
            </Button>
          </div>
        </SectionCard>
      )}

      {(order.scraps ?? []).length > 0 && (
        <SectionCard title="کسری و ضایعات" headerStyle="bar">
          <div className="flex flex-col gap-2">
            {(order.scraps ?? []).map((scrap) => (
              <div
                key={scrap.id}
                className="flex items-center justify-between rounded-lg border border-gray-100 p-3 text-xs"
              >
                <span className="text-gray-800">
                  {scrap.product?.name ?? `#${scrap.product_id}`} —{" "}
                  {scrap.type_label ??
                    (scrap.type === "missing" ? "کسری" : "ضایعات")}{" "}
                  {scrap.quantity}
                </span>
                <span className="text-gray-500">
                  {scrap.source_type.includes("SupplyOrder") ? "انبار" : "تولید"}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}
