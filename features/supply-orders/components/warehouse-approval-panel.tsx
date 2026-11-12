"use client";

// features/supply-orders/components/warehouse-approval-panel.tsx
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/ui/section-card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import { useSuppliers } from "@/features/reference-data/hooks/use-reference-data";
import {
  useSupplyOrder,
  useSupplyOrderMutations,
} from "../hooks/use-supply-orders";
import type { WarehouseStatus } from "../types";

const STATUS_OPTIONS = [
  { value: "accepted", label: "تایید کامل" },
  { value: "accepted_with_issues", label: "تایید با مغایرت" },
  { value: "rejected", label: "رد" },
];

const ACTION_OPTIONS = [
  { value: "split", label: "تقسیم (تامین جزئی)" },
  { value: "resource", label: "تامین مجدد" },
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
  const { warehouseApprove, decideIssue } = useSupplyOrderMutations();
  const { data: reasons } = useRejectionReasons("supply_order");
  const { data: suppliersData } = useSuppliers({ per_page: 100 });

  const [status, setStatus] = useState<WarehouseStatus>("accepted");
  const [deliveredQty, setDeliveredQty] = useState("");
  const [acceptedQty, setAcceptedQty] = useState("");
  const [missingQty, setMissingQty] = useState("");
  const [damagedQty, setDamagedQty] = useState("");
  const [reasonId, setReasonId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");

  const [action, setAction] = useState<"split" | "resource">("split");
  const [supplierId, setSupplierId] = useState<number | null>(null);
  const [expectedDate, setExpectedDate] = useState("");

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) return null;

  const approved = Boolean(order.warehouse_status);
  const needsDecision =
    approved &&
    order.warehouse_status !== "accepted" &&
    Boolean(order.decide_after);
  const supplierOptions = (suppliersData?.data ?? []).map((supplier) => ({
    value: supplier.id,
    label: supplier.name,
  }));
  const reasonOptions = (reasons ?? []).map((reason) => ({
    value: reason.id,
    label: reason.title,
  }));
  const orderedQty =
    order.component?.ordered_quantity ?? order.component?.quantity ?? null;
  const deliveredQtyValue =
    deliveredQty || (orderedQty != null ? String(orderedQty) : "");

  const handleApprove = () => {
    warehouseApprove.mutate(
      {
        id: orderId,
        payload: {
          status,
          delivered_quantity: deliveredQtyValue
            ? Number(deliveredQtyValue)
            : null,
          accepted_quantity: acceptedQty ? Number(acceptedQty) : null,
          missing_quantity: missingQty ? Number(missingQty) : null,
          damaged_quantity: damagedQty ? Number(damagedQty) : null,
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

  const handleDecide = () => {
    if (supplierId == null || !expectedDate) {
      toast.error("تامین‌کننده و تاریخ آماده‌سازی الزامی است");
      return;
    }
    decideIssue.mutate(
      {
        id: orderId,
        payload: {
          action,
          supplier_id: supplierId,
          expected_date: expectedDate,
        },
      },
      {
        onSuccess: () => {
          toast.success("تصمیم ثبت شد");
          onDone?.();
        },
        onError: () => toast.error("ثبت تصمیم ناموفق بود"),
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

      {!approved && (
        <SectionCard contentClassName="flex flex-col gap-5 p-6">
          <SegmentedControl
            options={STATUS_OPTIONS}
            value={status}
            onChange={(value) => setStatus(value as WarehouseStatus)}
          />

          <FormField label="مقدار تحویل‌شده">
            <Input
              type="number"
              dir="ltr"
              value={deliveredQtyValue}
              onChange={(e) => setDeliveredQty(e.target.value)}
            />
          </FormField>

          {status !== "accepted" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="مقدار تاییدشده">
                <Input
                  type="number"
                  dir="ltr"
                  value={acceptedQty}
                  onChange={(e) => setAcceptedQty(e.target.value)}
                />
              </FormField>
              <FormField label="کسری">
                <Input
                  type="number"
                  dir="ltr"
                  value={missingQty}
                  onChange={(e) => setMissingQty(e.target.value)}
                />
              </FormField>
              <FormField label="آسیب‌دیده">
                <Input
                  type="number"
                  dir="ltr"
                  value={damagedQty}
                  onChange={(e) => setDamagedQty(e.target.value)}
                />
              </FormField>
            </div>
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
              disabled={warehouseApprove.isPending}
            >
              {warehouseApprove.isPending ? "در حال ثبت..." : "ثبت تایید انبار"}
            </Button>
          </div>
        </SectionCard>
      )}

      {needsDecision && (
        <SectionCard title="تصمیم درباره مغایرت" headerStyle="bar">
          <div className="flex flex-col gap-5">
            <p className="text-xs text-gray-500">
              مهلت تصمیم: {order.decide_after ?? "—"}
            </p>
            <SegmentedControl
              options={ACTION_OPTIONS}
              value={action}
              onChange={(value) => setAction(value as "split" | "resource")}
            />
            <FormField label="تامین‌کننده">
              <Select
                instanceId="decide-supplier"
                placeholder="انتخاب کنید..."
                options={supplierOptions}
                value={
                  supplierOptions.find((option) => option.value === supplierId) ??
                  null
                }
                onChange={(option) =>
                  setSupplierId(option ? Number(option.value) : null)
                }
              />
            </FormField>
            <FormField label="تاریخ آماده‌سازی">
              <DateField value={expectedDate} onChange={setExpectedDate} />
            </FormField>
            <div className="flex justify-end">
              <Button
                variant="default"
                onClick={handleDecide}
                disabled={decideIssue.isPending}
              >
                {decideIssue.isPending ? "در حال ثبت..." : "ثبت تصمیم"}
              </Button>
            </div>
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
