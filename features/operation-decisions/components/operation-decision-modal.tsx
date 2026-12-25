"use client";

// features/operation-decisions/components/operation-decision-modal.tsx
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useProductionBatch } from "@/features/production-batches/hooks/use-production-batches";
import { useSupplyOrder } from "@/features/supply-orders/hooks/use-supply-orders";
import {
  can,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { getApiFieldErrors } from "@/lib/api-error";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import {
  useBatchOperationShifts,
  useOperationDecisionMutations,
  useSupplyOrderOperationShifts,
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
  excludeSupplierId,
  value,
  onChange,
  instanceId,
  disabled = false,
}: {
  productId: number | null | undefined;
  requiredQuantity: number;
  excludeSupplierId?: number | null;
  value: number | null;
  onChange: (supplierId: number | null) => void;
  instanceId: string;
  disabled?: boolean;
}) {
  const { data = [] } = useSystematicSuppliers(productId, excludeSupplierId);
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
      placeholder={productId ? "انتخاب تامین‌کننده..." : "کالا مشخص نیست"}
      isDisabled={disabled || !productId}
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
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "operation-decisions.manage");
  const readOnly = !canManage;
  const { createForSupplyOrder, createForBatch } =
    useOperationDecisionMutations();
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

  // Missing/scrap is product-scoped: one supplier row per product, while the
  // payload still sends one row per component_id (backend groups by product).
  const productGroups = useMemo(() => {
    const groups = new Map<
      number,
      { product_id: number; name: string; quantity: number; componentIds: number[] }
    >();
    resolvedComponents.forEach((component) => {
      const existing = groups.get(component.product_id);
      if (existing) {
        existing.quantity += component.quantity;
        existing.componentIds.push(component.id);
      } else {
        groups.set(component.product_id, {
          product_id: component.product_id,
          name: component.name,
          quantity: component.quantity,
          componentIds: [component.id],
        });
      }
    });
    return Array.from(groups.values());
  }, [resolvedComponents]);

  const productId =
    source === "supply_order"
      ? (supplyOrder?.component?.product_id ?? null)
      : null;

  // sady: مقدار none (تصمیم ثبت‌نشده) باید «همان تامین‌کننده» نمایش داده شود
  const initialSupplyDecision: SupplyDecision =
    decision?.supply_decision === "new" ? "new" : "same";
  const [supplyDecision, setSupplyDecision] = useState<SupplyDecision>(
    initialSupplyDecision
  );
  // Systematic value; displayed for context and used to gate supplier capacity.
  const delayedQuantity = decision?.delayed_quantity ?? defaultQuantity ?? 0;
  const [supplierId, setSupplierId] = useState<number | null>(
    decision?.supplier_id ?? null
  );
  const [productSuppliers, setProductSuppliers] = useState<
    Record<number, number | null>
  >({});
  const [slotId, setSlotId] = useState<number | null>(
    decision?.production_slot_id ?? null
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(
    decision?.production_slot?.date ?? null
  );
  const [notes, setNotes] = useState(decision?.notes ?? "");
  const [slotError, setSlotError] = useState<string | null>(null);

  // sady: با باز شدن مودال برای هر تصمیم، مقادیر از نو همگام شوند
  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupplyDecision(
      decision?.supply_decision === "new" ? "new" : "same"
    );
    setSupplierId(decision?.supplier_id ?? null);
    setSlotId(decision?.production_slot_id ?? null);
    setSelectedDate(decision?.production_slot?.date ?? null);
    setNotes(decision?.notes ?? "");
    setSlotError(null);
  }, [open, decision?.id]);

  // sady: نام تامین‌کننده فعلی برای گزینه «همان تامین‌کننده»
  const currentSupplierName =
    decision?.supplier?.name ??
    sameSupplierName ??
    (source === "supply_order" ? supplyOrder?.supplier?.name : null) ??
    null;

  const selectedProductSupplier =
    Object.values(productSuppliers).find((value) => value != null) ?? null;
  const shiftSupplierId =
    supplyDecision === "new"
      ? source === "supply_order"
        ? supplierId
        : selectedProductSupplier
      : null;
  const shiftParams = {
    supply_decision: supplyDecision,
    supplier_id: shiftSupplierId,
  };
  const shiftsReady =
    supplyDecision === "same" ||
    (source === "supply_order"
      ? supplierId != null
      : selectedProductSupplier != null);

  const supplyOrderShifts = useSupplyOrderOperationShifts(
    source === "supply_order" ? sourceId : 0,
    shiftParams,
    open && source === "supply_order" && shiftsReady
  );
  const batchShifts = useBatchOperationShifts(
    source === "production_batch" ? sourceId : 0,
    shiftParams,
    open && source === "production_batch" && shiftsReady
  );
  const operationShifts =
    source === "supply_order" ? supplyOrderShifts.data : batchShifts.data;

  const dateOptions = useMemo(() => {
    if (operationShifts?.dates?.length) {
      return operationShifts.dates.map((group) => ({
        value: group.date,
        label: group.date,
      }));
    }
    return Array.from(
      new Set((operationShifts?.shifts ?? []).map((shift) => shift.date))
    ).map((date) => ({ value: date, label: date }));
  }, [operationShifts]);

  const effectiveDate = selectedDate;

  const shiftOptions = useMemo(() => {
    if (!effectiveDate) return [];
    const shifts =
      operationShifts?.dates?.find((group) => group.date === effectiveDate)
        ?.shifts ??
      (operationShifts?.shifts ?? []).filter(
        (shift) => shift.date === effectiveDate
      );
    return shifts
      .filter(
        (shift) =>
          (shift.operation_available_capacity ?? shift.available_capacity ?? 0) >
          0
      )
      .map((shift) => {
        const available =
          shift.operation_available_capacity ?? shift.available_capacity ?? 0;
        const required =
          shift.required_minutes ?? operationShifts?.total_minutes ?? 0;
        return {
          value: shift.id,
          label: `${shift.shift_label} — ظرفیت قابل انتخاب: ${formatPrice(
            available
          )} از ${formatPrice(required)} دقیقه${
            shift.is_original_slot ? " — ظرفیت آزادشده" : ""
          }`,
        };
      });
  }, [operationShifts, effectiveDate]);

  const pending = createForSupplyOrder.isPending || createForBatch.isPending;

  const handleSubmit = () => {
    if (readOnly) return;
    if (supplyDecision === "new") {
      if (source === "supply_order" && supplierId == null) {
        toast.error("تامین‌کننده جدید را انتخاب کنید.");
        return;
      }
      if (
        source === "production_batch" &&
        productGroups.length > 0 &&
        productGroups.some(
          (group) => productSuppliers[group.product_id] == null
        )
      ) {
        toast.error("برای همه کالاهای کسری تامین‌کننده انتخاب کنید.");
        return;
      }
    }

    if (slotId == null) {
      toast.error("انتخاب شیفت تولید الزامی است.");
      return;
    }

    setSlotError(null);

    const payload: StoreOperationDecisionPayload = {
      supply_decision: supplyDecision,
      supplier_id: supplyDecision === "new" ? supplierId : null,
      suppliers:
        supplyDecision === "new" && source === "production_batch"
          ? productGroups.flatMap((group) => {
              const selectedSupplier = productSuppliers[group.product_id];
              if (selectedSupplier == null) return [];
              return group.componentIds.map((componentId) => ({
                component_id: componentId,
                supplier_id: selectedSupplier,
              }));
            })
          : undefined,
      production_slot_id: slotId,
      notes: notes.trim() || null,
    };

    const onSuccess = (result: OperationDecision) => {
      const count = result.delayed_batches?.length ?? 0;
      toast.success(
        count > 1
          ? `تصمیم عملیات ثبت شد؛ تولید تاخیر در ${count} شیفت تقسیم شد.`
          : "تصمیم عملیات ثبت شد"
      );
      onClose();
    };
    const onError = (error: unknown) => {
      const fieldErrors = getApiFieldErrors(error);
      setSlotError(fieldErrors.production_slot_id ?? null);
      toast.error(getApiErrorMessage(error, "ثبت تصمیم عملیات ناموفق بود"));
    };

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
    <Modal
      open={open}
      onClose={onClose}
      title={readOnly ? "جزئیات تصمیم عملیات" : "ثبت تصمیم عملیات"}
      size="lg"
    >
      <div className="flex flex-col gap-4">
        {/* sady: باکس‌های اطلاعاتی مرتب و هم‌تراز */}
        <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
          <span>علت تاخیر</span>
          <span className="font-semibold text-gray-900">
            {decision?.delay_cause_label ??
              DELAY_CAUSE_LABELS[decision?.delay_cause ?? defaultDelayCause]}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
          <span>مقدار تاخیر (سیستمی)</span>
          <span className="font-semibold text-gray-900">{delayedQuantity}</span>
        </div>

        <FormField label="تصمیم تامین">
          {/* sady: دو گزینه هم‌اندازه تمام‌عرض تا گزینه انتخاب‌شده واضح باشد */}
          <SegmentedControl
            options={SUPPLY_DECISION_OPTIONS}
            value={supplyDecision}
            disabled={readOnly}
            className="grid w-full grid-cols-2"
            onChange={(value) => setSupplyDecision(value as SupplyDecision)}
          />
          {supplyDecision === "same" && currentSupplierName && (
            <p className="mt-1.5 text-xs text-gray-500">
              تامین‌کننده فعلی:{" "}
              <span className="font-medium text-gray-700">
                {currentSupplierName}
              </span>
            </p>
          )}
        </FormField>

        {supplyDecision === "new" && source === "supply_order" && (
          <FormField label="تامین‌کننده جدید (سیستمی)">
            <SystematicSupplierSelect
              instanceId="decision-supplier"
              productId={productId}
              requiredQuantity={delayedQuantity}
              excludeSupplierId={supplyOrder?.supplier_id}
              value={supplierId}
              onChange={setSupplierId}
              disabled={readOnly}
            />
          </FormField>
        )}

        {supplyDecision === "new" &&
          source === "production_batch" &&
          productGroups.length > 0 && (
            <div className="space-y-2 rounded-lg border border-gray-200 p-3">
              <p className="text-xs font-semibold text-gray-700">
                تامین‌کننده هر کالای کسری (سیستمی)
              </p>
              {productGroups.map((group) => (
                <div
                  key={group.product_id}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="text-xs text-gray-600">
                    {group.name} ({group.quantity})
                  </span>
                  <div className="w-56">
                    <SystematicSupplierSelect
                      instanceId={`decision-product-${group.product_id}`}
                      productId={group.product_id}
                      requiredQuantity={group.quantity}
                      value={productSuppliers[group.product_id] ?? null}
                      onChange={(value) =>
                        setProductSuppliers((prev) => ({
                          ...prev,
                          [group.product_id]: value,
                        }))
                      }
                      disabled={readOnly}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

        {operationShifts && (
          <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
            <div>
              مجموع دقیقه مورد نیاز:{" "}
              <span className="font-semibold text-gray-900">
                {operationShifts.total_minutes}
              </span>
            </div>
            <div>
              زودترین تاریخ تولید عادی:{" "}
              <span className="font-semibold text-gray-900">
                {operationShifts.earliest_shift_date}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-gray-500">
              شیفت‌های قبل از این تاریخ فقط در صورت آزادشدن ظرفیت اصلی قابل
              انتخاب هستند.
            </p>
          </div>
        )}

        <FormField label="تاریخ شیفت تولید">
          <Select
            instanceId="decision-shift-date"
            isClearable
            isDisabled={readOnly}
            placeholder="انتخاب تاریخ..."
            options={dateOptions}
            value={
              dateOptions.find((option) => option.value === effectiveDate) ??
              null
            }
            onChange={(option) => {
              setSelectedDate(option ? String(option.value) : null);
              setSlotId(null);
              setSlotError(null);
            }}
          />
        </FormField>

        <FormField label="شیفت تولید" error={slotError ?? undefined}>
          <Select
            instanceId="decision-slot"
            isDisabled={readOnly || !effectiveDate}
            placeholder={
              effectiveDate ? "انتخاب شیفت..." : "ابتدا تاریخ را انتخاب کنید"
            }
            options={shiftOptions}
            value={
              shiftOptions.find((option) => option.value === slotId) ?? null
            }
            onChange={(option) => {
              setSlotId(option ? Number(option.value) : null);
              setSlotError(null);
            }}
          />
        </FormField>

        <FormField label="توضیحات">
          <Textarea
            rows={3}
            disabled={readOnly}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="توضیحات تصمیم..."
          />
        </FormField>

        <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
          <Button variant="ghost" onClick={onClose}>
            {readOnly ? "بستن" : "انصراف"}
          </Button>
          {!readOnly && (
            <Button variant="primary" onClick={handleSubmit} disabled={pending}>
              {pending ? "در حال ثبت..." : "ثبت تصمیم"}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
