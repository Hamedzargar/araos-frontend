"use client";

// features/supply-orders/components/supply-warehouse-approval-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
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

/** `warehouse_approval` stage — receipt the goods / decide the issue (§16.11). */
export function SupplyWarehouseApprovalPage({ orderId }: { orderId: number }) {
  const router = useRouter();
  const { data: order, isLoading } = useSupplyOrder(orderId);
  const { warehouseApprove, decideIssue } = useSupplyOrderMutations();
  const { data: reasons } = useRejectionReasons("supply_order");
  const { data: suppliersData } = useSuppliers({ per_page: 100 });

  const [status, setStatus] = useState<WarehouseStatus>("accepted");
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
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) return null;

  const back = () => router.push(`/dashboard/supply-orders/${orderId}`);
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
  const deliveredQty =
    order.deliveries?.[0]?.delivered_quantity ??
    order.component?.quantity ??
    null;

  const handleApprove = () => {
    warehouseApprove.mutate(
      {
        id: orderId,
        payload: {
          status,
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
          back();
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
        payload: { action, supplier_id: supplierId, expected_date: expectedDate },
      },
      {
        onSuccess: () => {
          toast.success("تصمیم ثبت شد");
          back();
        },
        onError: () => toast.error("ثبت تصمیم ناموفق بود"),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <SectionCard contentClassName="p-6">
        <div className="flex items-center justify-between gap-3">
          <Badge
            tone={
              order.warehouse_status
                ? WAREHOUSE_TONE[order.warehouse_status]
                : "gray"
            }
          >
            {order.warehouse_status_label ?? (approved ? "ثبت شده" : "در انتظار")}
          </Badge>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <h1 className="text-base font-bold text-gray-900">تایید انبار</h1>
              <p className="text-xs text-gray-500">
                مقدار تحویل‌شده: {deliveredQty ?? "—"}
              </p>
            </div>
            <Button variant="ghost" size="sm" aria-label="بازگشت" onClick={back}>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SectionCard>

      {!approved && (
        <SectionCard contentClassName="flex flex-col gap-5 p-6">
          <SegmentedControl
            options={STATUS_OPTIONS}
            value={status}
            onChange={(value) => setStatus(value as WarehouseStatus)}
          />

          {status !== "accepted" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-gray-800">
                  مقدار تاییدشده
                </span>
                <Input
                  type="number"
                  dir="ltr"
                  value={acceptedQty}
                  onChange={(e) => setAcceptedQty(e.target.value)}
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-gray-800">کسری</span>
                <Input
                  type="number"
                  dir="ltr"
                  value={missingQty}
                  onChange={(e) => setMissingQty(e.target.value)}
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-gray-800">
                  آسیب‌دیده
                </span>
                <Input
                  type="number"
                  dir="ltr"
                  value={damagedQty}
                  onChange={(e) => setDamagedQty(e.target.value)}
                />
              </label>
            </div>
          )}

          {status === "rejected" && (
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-gray-800">دلیل رد</span>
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
            </label>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-gray-800">توضیحات</span>
            <Textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={back}>
              انصراف
            </Button>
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
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-gray-800">
                تامین‌کننده
              </span>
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
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-gray-800">
                تاریخ آماده‌سازی
              </span>
              <DateField value={expectedDate} onChange={setExpectedDate} />
            </label>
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
