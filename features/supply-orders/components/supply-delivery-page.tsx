"use client";

// features/supply-orders/components/supply-delivery-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { InfoTile } from "@/components/ui/info-tile";
import { Input } from "@/components/ui/input";
import { ProductSpecsCard } from "@/components/ui/product-specs-card";
import { Select } from "@/components/ui/select";
import { Stepper } from "@/components/ui/stepper";
import { Textarea } from "@/components/ui/textarea";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import {
  canActSupplyOrders,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { formatPrice, toEnglishDigits } from "@/lib/utils";
import {
  useSupplyOrder,
  useSupplyOrderMutations,
} from "../hooks/use-supply-orders";
import { useSupplyOrderFreeze } from "../hooks/use-supply-order-freeze";
import { SupplyComponentSpecs } from "./supply-component-info";
import type { SupplyOrder } from "../types";
import { supplyOrderItemNetTotal } from "../types";

type Step = "confirm" | "promised" | "couldnt" | "delay";

const DELIVERY_STEPS: { key: Step; label: string }[] = [
  { key: "confirm", label: "تایید تامین" },
  { key: "promised", label: "اعلام تاریخ تحویل" },
  { key: "couldnt", label: "عدم تامین" },
  { key: "delay", label: "تاخیر" },
];

const NO_COMPLETED_STEPS = new Set<string>();

function money(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

/** Remaining time until the expected date (Jalali → Gregorian diff). */
function remainingLabel(expectedDate?: string | null): string | null {
  if (!expectedDate) return null;
  const target = new DateObject({ date: expectedDate, calendar: persian });
  if (!target.isValid) return null;
  const diffMs = target.toDate().getTime() - Date.now();
  if (diffMs <= 0) return "گذشته";
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return `${days} روز و ${hours} ساعت`;
}

function settlementLabel(order: SupplyOrder) {
  const method =
    order.settlement_method === "credit"
      ? "اعتباری"
      : order.settlement_method === "cash"
        ? "نقدی"
        : null;
  const exec =
    order.payment_execution === "check"
      ? "چک"
      : order.payment_execution === "bank_transfer"
        ? "انتقال بانکی"
        : null;
  return [method, exec].filter(Boolean).join(" - ") || "—";
}

/** `warehouse_delivery` stage — confirm supply, then record the delivery (§16.10). */
export function SupplyDeliveryPage({ orderId }: { orderId: number }) {
  const router = useRouter();
  const { data: order, isLoading } = useSupplyOrder(orderId);
  const { isFrozen } = useSupplyOrderFreeze(order);
  const { data: permissions } = usePermissions();
  const canAct = canActSupplyOrders(permissions);
  const { setDeliveryDate, delay, rejectStage } = useSupplyOrderMutations();
  const { data: reasons } = useRejectionReasons("supply_order");

  const [step, setStep] = useState<Step>("confirm");
  const [promisedDate, setPromisedDate] = useState("");
  const [delivererName, setDelivererName] = useState("");
  const [deliveryDescription, setDeliveryDescription] = useState("");
  const [description, setDescription] = useState("");
  const [reasonId, setReasonId] = useState<number | null>(null);
  const [announcedDate, setAnnouncedDate] = useState("");
  const [supplyable, setSupplyable] = useState<boolean | null>(true);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) return null;

  const component = order.component;
  const netTotal = order.net_total ?? supplyOrderItemNetTotal(component);
  const buyingStage = order.stages?.find((stage) => stage.key === "buying");
  const deliveryStage = order.stages?.find(
    (stage) => stage.key === "warehouse_delivery"
  );
  const deliveryBlocked =
    order.stages != null &&
    (buyingStage?.status !== "done" || deliveryStage?.can_act === false);
  const supplierName = order.supplier?.name ?? order.supplier_name;
  const reasonOptions = (reasons ?? []).map((reason) => ({
    value: reason.id,
    label: reason.title,
  }));
  // Reject is only allowed while the backend marks the stage actionable.
  const canReject =
    order.status !== "cancelled" && deliveryStage?.can_act === true;
  const pending =
    setDeliveryDate.isPending || delay.isPending || rejectStage.isPending;
  const remaining = remainingLabel(order.expected_date);
  const overdue = Boolean(order.is_overdue);
  const today = toEnglishDigits(
    new DateObject({ calendar: persian }).format("YYYY/MM/DD")
  );
  const stepIndex = DELIVERY_STEPS.findIndex((entry) => entry.key === step);
  const promisedDateValue = promisedDate || order.promised_delivery_date || "";
  const delivererNameValue = delivererName || order.deliverer_name || "";
  const deliveryDescriptionValue =
    deliveryDescription || order.delivery_description || "";

  const back = () => router.push(`/dashboard/supply-orders/${orderId}`);

  const handleAnnounceDate = () => {
    if (!canAct) {
      toast.error("شما مجاز به انجام این عملیات نیستید");
      return;
    }
    if (overdue) {
      toast.error("سفارش معوق است؛ تاخیر ثبت کنید یا عدم تامین را اعلام کنید");
      return;
    }
    if (!promisedDateValue) {
      toast.error("تاریخ تحویل اعلامی الزامی است");
      return;
    }
    if (!delivererNameValue) {
      toast.error("نام تحویل‌دهنده الزامی است");
      return;
    }
    setDeliveryDate.mutate(
      {
        id: orderId,
        payload: {
          promised_delivery_date: promisedDateValue,
          deliverer_name: delivererNameValue,
          delivery_description: deliveryDescriptionValue || null,
        },
      },
      {
        onSuccess: () => {
          toast.success("تاریخ تحویل اعلام شد");
          back();
        },
        onError: () => toast.error("ثبت تاریخ تحویل ناموفق بود"),
      }
    );
  };

  const handleCouldnt = () => {
    if (!canAct) {
      toast.error("شما مجاز به انجام این عملیات نیستید");
      return;
    }
    if (reasonId == null) {
      toast.error("دلیل عدم تامین الزامی است");
      return;
    }
    rejectStage.mutate(
      {
        id: orderId,
        stage: "warehouse_delivery",
        payload: {
          rejection_reason_id: reasonId,
          notes: description || null,
        },
      },
      {
        onSuccess: () => {
          toast.success("عدم تامین ثبت شد");
          back();
        },
        onError: () => toast.error("ثبت ناموفق بود"),
      }
    );
  };

  const handleDelay = () => {
    if (!canAct) {
      toast.error("شما مجاز به انجام این عملیات نیستید");
      return;
    }
    if (reasonId == null || !announcedDate) {
      toast.error("دلیل و تاریخ اعلامی الزامی است");
      return;
    }
    delay.mutate(
      {
        id: orderId,
        payload: {
          reason_id: reasonId,
          description: description || null,
          announced_date: announcedDate,
        },
      },
      {
        onSuccess: () => {
          toast.success("تاخیر ثبت شد");
          back();
        },
        onError: () => toast.error("ثبت تاخیر ناموفق بود"),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-4">
      {!canAct && (
        <Alert tone="warning" title="دسترسی فقط خواندنی">
          شما مجاز به انجام عملیات روی این سفارش نیستید.
        </Alert>
      )}
      <div className="flex flex-col space-y-4 rounded-xl border border-gray-200 p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-gray-200 pb-5">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" aria-label="بازگشت" onClick={back}>
              <ArrowRight className="h-4 w-4" />
            </Button>
            <div className="text-right">
              <h1 className="text-xl font-bold text-gray-900">
                پیگیری خرید کالا
              </h1>
              <p className="text-xs text-gray-500">
                ثبت خرید و هماهنگی تحویل به انبار
              </p>
            </div>
          </div>
          <Badge tone={order.is_overdue ? "red" : "gray"}>
            {order.is_overdue ? "معوق" : "در موعد"}
          </Badge>
        </div>

        {deliveryBlocked && (
          <Alert tone="warning" title="مرحله خرید تکمیل نشده است">
            تا زمانی که مرحله خرید تکمیل نشود، ثبت تحویل به انبار ممکن نیست.
          </Alert>
        )}

        <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
          <span className="text-xs text-gray-600">
            موعد تحویل مورد انتظار: {order.expected_date ?? "—"}
          </span>
          <span className="text-sm font-bold text-gray-900">
            {remaining ?? "—"}
          </span>
        </div>

        {order.promised_delivery_date && (
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
            <span className="text-xs text-gray-600">تاریخ تحویل اعلامی</span>
            <span className="text-sm font-bold text-gray-900">
              {order.promised_delivery_date}
            </span>
          </div>
        )}

        {order.deliverer_name && (
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
            <span className="text-xs text-gray-600">تحویل‌دهنده</span>
            <span className="text-sm font-bold text-gray-900">
              {order.deliverer_name}
            </span>
          </div>
        )}

        {order.delivery_description && (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-xs text-gray-600">
            {order.delivery_description}
          </div>
        )}
      </div>

      <Stepper
        steps={DELIVERY_STEPS}
        current={stepIndex}
        completed={NO_COMPLETED_STEPS}
        disableFuture={false}
        onStepClick={(index) => setStep(DELIVERY_STEPS[index].key)}
      />

      {component && (
        <div className="flex flex-col gap-4">
          <ProductSpecsCard
            product={
              component.product ?? { name: component.product_name ?? "—" }
            }
            onDetailsClick={() =>
              router.push(`/dashboard/products/${component.product_id}`)
            }
          />
          <div className="rounded-xl border border-gray-200 p-5">
            <SupplyComponentSpecs
              item={component}
              supplierName={supplierName}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col space-y-4 rounded-xl border border-gray-200 p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <InfoTile label="تامین‌کننده" value={supplierName} />
          <InfoTile label="کارشناس مسئول" value={undefined} />
          <InfoTile
            label="زمان آماده‌سازی (Lead time)"
            value={
              component?.lead_time_normal != null
                ? `عادی: ${component.lead_time_normal} روز`
                : undefined
            }
          />
          <InfoTile label="موعد تحویل پروژه" value={component?.delivery_date} />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <InfoTile
            label="نیاز خالص"
            value={
              (component?.ordered_quantity ?? component?.net_need) != null
                ? `${component?.ordered_quantity ?? component?.net_need} عدد`
                : undefined
            }
          />
          <InfoTile
            label="قیمت ادعایی"
            value={money(component?.claimed_price)}
          />
          <InfoTile label="قیمت خالص کل" value={money(netTotal)} />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <InfoTile
            label="مالیات بر ارزش افزوده"
            value={money(order.tax_amount)}
          />
          <InfoTile
            label="قیمت نهایی فاکتور"
            value={money(order.final_amount)}
          />
          <InfoTile label="مبلغ پرداخت‌شده" value={money(order.paid_amount)} />
          <InfoTile label="روش پرداخت" value={settlementLabel(order)} />
        </div>
      </div>

      {step === "confirm" && (
        <div className="flex flex-col space-y-4 rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="pb-5">
            <h2 className="text-xl font-bold text-gray-900">
              اطلاعات خرید و تعهد تامین
            </h2>
          </div>

          <div className="flex flex-col gap-4">
            <span className="text-sm font-medium text-gray-800">
              آیا محصول قابل تامین است؟
            </span>
            <div className="flex gap-6">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                <input
                  type="radio"
                  name="supplyable"
                  checked={supplyable === true}
                  disabled={overdue}
                  onChange={() => setSupplyable(true)}
                  className="h-5 w-5 accent-black"
                />
                بله
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                <input
                  type="radio"
                  name="supplyable"
                  checked={supplyable === false}
                  onChange={() => setSupplyable(false)}
                  className="h-5 w-5 accent-black"
                />
                خیر
              </label>
            </div>
          </div>
        </div>
      )}

      {step === "promised" && (
        <div className="flex flex-col space-y-4 rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="border-b border-gray-200 pb-5">
            <h2 className="text-xl font-bold text-gray-900">
              اعلام تاریخ تحویل
            </h2>
          </div>
          <FormField label="تاریخ تحویل اعلامی *">
            <DateField
              value={promisedDateValue}
              onChange={setPromisedDate}
              placeholder="مثال: ۱۴۰۵/۰۲/۱۲"
              minDate={today}
              maxDate={order.expected_date}
            />
          </FormField>
          <FormField label="نام تحویل‌دهنده *">
            <Input
              placeholder="نام و نام خانوادگی"
              value={delivererNameValue}
              onChange={(e) => setDelivererName(e.target.value)}
            />
          </FormField>
          <FormField label="توضیحات تحویل">
            <Textarea
              rows={4}
              placeholder="توضیحات تکمیلی تحویل کالا"
              value={deliveryDescriptionValue}
              onChange={(e) => setDeliveryDescription(e.target.value)}
            />
          </FormField>
        </div>
      )}

      {step === "couldnt" && (
        <div className="flex flex-col space-y-4 rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="border-b border-gray-200 pb-5">
            <h2 className="text-xl font-bold text-gray-900">عدم تامین کالا</h2>
          </div>
          <FormField label="دلیل عدم تامین *">
            <Select
              instanceId="couldnt-reason"
              placeholder="انتخاب کنید..."
              options={reasonOptions}
              value={
                reasonOptions.find((option) => option.value === reasonId) ?? null
              }
              onChange={(option) =>
                setReasonId(option ? Number(option.value) : null)
              }
            />
          </FormField>
          <FormField label="توضیحات">
            <Textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </FormField>
        </div>
      )}

      {step === "delay" && (
        <div className="flex flex-col space-y-4 rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="border-b border-gray-200 pb-5">
            <h2 className="text-xl font-bold text-gray-900">ثبت تاخیر</h2>
          </div>
          <FormField label="دلیل تاخیر *">
            <Select
              instanceId="delay-reason"
              placeholder="انتخاب کنید..."
              options={reasonOptions}
              value={
                reasonOptions.find((option) => option.value === reasonId) ?? null
              }
              onChange={(option) =>
                setReasonId(option ? Number(option.value) : null)
              }
            />
          </FormField>
          <FormField label="تاریخ اعلامی جدید *">
            <DateField
              value={announcedDate}
              onChange={setAnnouncedDate}
              placeholder="مثال: ۱۴۰۵/۰۲/۱۲"
            />
          </FormField>
          <FormField label="توضیحات">
            <Textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </FormField>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-gray-200 pt-4">
        {step !== "delay" ? (
          <Button
            variant="outline"
            disabled={isFrozen || !canAct}
            onClick={() => setStep("delay")}
          >
            ثبت تاخیر
          </Button>
        ) : (
          <span />
        )}
        {step === "confirm" && (
          <Button
            variant="default"
            disabled={deliveryBlocked || !canReject || isFrozen || !canAct}
            onClick={() =>
              setStep(overdue || supplyable === false ? "couldnt" : "promised")
            }
          >
            مرحله بعد
          </Button>
        )}
        {step === "promised" && (
          <Button
            variant="default"
            onClick={handleAnnounceDate}
            disabled={deliveryBlocked || pending || !canReject || isFrozen || !canAct}
          >
            {setDeliveryDate.isPending ? "در حال ثبت..." : "ثبت تاریخ تحویل"}
          </Button>
        )}
        {step === "couldnt" && (
          <Button
            variant="default"
            onClick={handleCouldnt}
            disabled={deliveryBlocked || pending || !canReject || isFrozen || !canAct}
          >
            {rejectStage.isPending ? "در حال ثبت..." : "ثبت عدم تامین"}
          </Button>
        )}
        {step === "delay" && (
          <Button
            variant="default"
            onClick={handleDelay}
            disabled={deliveryBlocked || pending || !canReject || isFrozen || !canAct}
          >
            {delay.isPending ? "در حال ثبت..." : "ثبت تاخیر"}
          </Button>
        )}
      </div>
    </div>
  );
}
