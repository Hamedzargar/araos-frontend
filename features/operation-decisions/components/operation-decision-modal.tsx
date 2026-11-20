"use client";

// features/operation-decisions/components/operation-decision-modal.tsx
import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useProductionSlots } from "@/features/production-slots/hooks/use-production-slots";
import { useProductionBatch } from "@/features/production-batches/hooks/use-production-batches";
import { useSupplyOrder } from "@/features/supply-orders/hooks/use-supply-orders";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import {
  useOperationDecisionMutations,
  useSystematicSuppliers,
} from "../hooks/use-operation-decisions";
import {
  DELAY_CAUSE_LABELS,
  type DelayCause,
  type OperationDecision,
  type StoreOperationDecisionPayload,
  type SupplyDecision,
} from "../types";

export interface DecisionComponent {
  id: number;
  product_id: number;
  name: string;
  quantity: number;
}

interface OperationDecisionModalProps {
  open: boolean;
  onClose: () => void;
  source: "supply_order" | "production_batch";
  sourceId: number;
  defaultDelayCause: DelayCause;
  defaultQuantity?: number | null;
  /** Batch decisions with multiple missing components. */
  components?: DecisionComponent[];
  /** Shown as the "same supplier" option for control-1. */
  sameSupplierName?: string | null;
  /** Pending decision row opened from the operations queue. */
  decision?: OperationDecision | null;
}

const SUPPLY_DECISION_OPTIONS = [
  { value: "same", label: "همان تامین‌کننده" },
  { value: "new", label: "تامین‌کننده جدید" },
];

function SystematicSupplierSelect({
  productId,
  requiredQuantity,
  value,
  onChange,
  instanceId,
}: {
  productId: number | null | undefined;
  requiredQuantity: number;
  value: number | null;
  onChange: (supplierId: number | null) => void;
  instanceId: string;
}) {
  const { data = [] } = useSystematicSuppliers(productId);
  const options = useMemo(
    () =>
      data.map((row) => {
        const available = row.available_capacity;
        return {
          value: row.supplier_id,
          label: `${row.supplier.name}${
            row.offered_price != null
              ? ` — ${formatPrice(row.offered_price)} ریال`
              : ""
          }${
            available != null ? ` — ظرفیت: ${formatPrice(available)}` : ""
          }`,
          isDisabled:
            available != null && available < Math.max(1, requiredQuantity),
        };
      }),
    [data, requiredQuantity]
  );

  return (
    <Select
      instanceId={instanceId}
      placeholder={productId ? "انتخاب تامین‌کننده..." : "محصول مشخص نیست"}
      isDisabled={!productId}
      options={options}
      value={options.find((option) => option.value === value) ?? null}
      onChange={(option) => onChange(option ? Number(option.value) : null)}
    />
  );
}

export function OperationDecisionModal({
  open,
  onClose,
  source,
  sourceId,
  defaultDelayCause,
  defaultQuantity,
  components = [],
  sameSupplierName,
  decision = null,
}: OperationDecisionModalProps) {
  const { createForSupplyOrder, createForBatch } =
    useOperationDecisionMutations();
  const { data: slotsData } = useProductionSlots({ status: "open", per_page: 100 });
  const { data: supplyOrder } = useSupplyOrder(
    source === "supply_order" ? sourceId : 0
  );
  const { data: batch } = useProductionBatch(
    source === "production_batch" && components.length === 0 ? sourceId : 0
  );

  const resolvedComponents =
    components.length > 0
      ? components
      : (batch?.items ?? [])
          .filter((item) => (item.shortage_quantity ?? 0) > 0)
          .map((item) => ({
            id: item.id,
            product_id: item.product_id,
            name: item.product?.name ?? `#${item.product_id}`,
            quantity: item.shortage_quantity ?? 0,
          }));

  const productId =
    source === "supply_order"
      ? (supplyOrder?.component?.product_id ?? null)
      : null;

  const [supplyDecision, setSupplyDecision] = useState<SupplyDecision>(
    decision?.supply_decision ?? "same"
  );
  // Systematic value; displayed for context and used to gate supplier capacity.
  const delayedQuantity = decision?.delayed_quantity ?? defaultQuantity ?? 0;
  const [supplierId, setSupplierId] = useState<number | null>(
    decision?.supplier_id ?? null
  );
  const [componentSuppliers, setComponentSuppliers] = useState<
    Record<number, number | null>
  >({});
  const [slotId, setSlotId] = useState<number | null>(
    decision?.production_slot_id ?? null
  );
  const [notes, setNotes] = useState(decision?.notes ?? "");

  const slotOptions = useMemo(
    () =>
      (slotsData?.data ?? [])
        .map((slot) => {
          const operationAvailable =
            slot.remaining_capacity +
            Math.floor((slot.critical_capacity ?? 0) * 0.3);
          return {
            value: slot.id,
            label: `${slot.date} — ${slot.shift_label} (${formatPrice(
              operationAvailable
            )} دقیقه)`,
            operationAvailable,
          };
        })
        .filter((slot) => slot.operationAvailable > 0),
    [slotsData]
  );

  const pending = createForSupplyOrder.isPending || createForBatch.isPending;

  const handleSubmit = () => {
    if (supplyDecision === "new") {
      if (source === "supply_order" && supplierId == null) {
        toast.error("تامین‌کننده جدید را انتخاب کنید.");
        return;
      }
      if (
        source === "production_batch" &&
        resolvedComponents.length > 0 &&
        resolvedComponents.some(
          (component) => componentSuppliers[component.id] == null
        )
      ) {
        toast.error("برای همه اجزای کسری تامین‌کننده انتخاب کنید.");
        return;
      }
    }

    const payload: StoreOperationDecisionPayload = {
      supply_decision: supplyDecision,
      supplier_id: supplyDecision === "new" ? supplierId : null,
      suppliers:
        supplyDecision === "new" && source === "production_batch"
          ? resolvedComponents
              .filter((component) => componentSuppliers[component.id] != null)
              .map((component) => ({
                component_id: component.id,
                supplier_id: componentSuppliers[component.id]!,
              }))
          : undefined,
      production_slot_id: slotId,
      notes: notes.trim() || null,
    };

    const onSuccess = () => {
      toast.success("تصمیم عملیات ثبت شد");
      onClose();
    };
    const onError = (error: unknown) =>
      toast.error(getApiErrorMessage(error, "ثبت تصمیم عملیات ناموفق بود"));

    if (source === "supply_order") {
      createForSupplyOrder.mutate(
        { supplyOrderId: sourceId, payload },
        { onSuccess, onError }
      );
    } else {
      createForBatch.mutate(
        { batchId: sourceId, payload },
        { onSuccess, onError }
      );
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="ثبت تصمیم عملیات" size="lg">
      <div className="flex flex-col gap-4">
        <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
          علت تاخیر:{" "}
          {decision?.delay_cause_label ??
            DELAY_CAUSE_LABELS[decision?.delay_cause ?? defaultDelayCause]}
        </div>

        <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
          <span>مقدار تاخیر (سیستمی)</span>
          <span className="font-semibold text-gray-900">{delayedQuantity}</span>
        </div>

        <FormField label="تصمیم تامین">
          <SegmentedControl
            options={SUPPLY_DECISION_OPTIONS}
            value={supplyDecision}
            onChange={(value) => setSupplyDecision(value as SupplyDecision)}
          />
          {supplyDecision === "same" && sameSupplierName && (
            <p className="mt-1 text-[11px] text-gray-500">
              تامین‌کننده فعلی: {sameSupplierName}
            </p>
          )}
        </FormField>

        {supplyDecision === "new" && source === "supply_order" && (
          <FormField label="تامین‌کننده جدید (سیستمی)">
            <SystematicSupplierSelect
              instanceId="decision-supplier"
              productId={productId}
              requiredQuantity={delayedQuantity}
              value={supplierId}
              onChange={setSupplierId}
            />
          </FormField>
        )}

        {supplyDecision === "new" &&
          source === "production_batch" &&
          resolvedComponents.length > 0 && (
            <div className="space-y-2 rounded-lg border border-gray-200 p-3">
              <p className="text-xs font-semibold text-gray-700">
                تامین‌کننده هر جزء کسری (سیستمی)
              </p>
              {resolvedComponents.map((component) => (
                <div
                  key={component.id}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="text-xs text-gray-600">
                    {component.name} ({component.quantity})
                  </span>
                  <div className="w-56">
                    <SystematicSupplierSelect
                      instanceId={`decision-component-${component.id}`}
                      productId={component.product_id}
                      requiredQuantity={component.quantity}
                      value={componentSuppliers[component.id] ?? null}
                      onChange={(value) =>
                        setComponentSuppliers((prev) => ({
                          ...prev,
                          [component.id]: value,
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

        <FormField label="شیفت تولید (اختیاری)">
          <Select
            instanceId="decision-slot"
            isClearable
            placeholder="انتخاب شیفت..."
            options={slotOptions}
            value={
              slotOptions.find((option) => option.value === slotId) ?? null
            }
            onChange={(option) => setSlotId(option ? Number(option.value) : null)}
          />
        </FormField>

        <FormField label="توضیحات">
          <Textarea
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="توضیحات تصمیم..."
          />
        </FormField>

        <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
          <Button variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={pending}>
            {pending ? "در حال ثبت..." : "ثبت تصمیم"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
