"use client";

// features/supply-orders/components/supply-delivery-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { InfoTile } from "@/components/ui/info-tile";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/ui/section-card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import { formatPrice, toEnglishDigits } from "@/lib/utils";
import {
  useSupplyOrder,
  useSupplyOrderMutations,
} from "../hooks/use-supply-orders";
import { SupplyComponentHeader } from "./supply-component-info";
import type { SupplyOrder } from "../types";

type Step = "confirm" | "delivered" | "couldnt" | "delay";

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
  const { deliver, delay, rejectStage } = useSupplyOrderMutations();
  const { data: reasons } = useRejectionReasons("supply_order");

  const [step, setStep] = useState<Step>("confirm");
  const [deliveredDate, setDeliveredDate] = useState("");
  const [delivererName, setDelivererName] = useState("");
  const [description, setDescription] = useState("");
  const [reasonId, setReasonId] = useState<number | null>(null);
  const [announcedDate, setAnnouncedDate] = useState("");
  const [supplyable, setSupplyable] = useState<boolean | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) return null;

  const component = order.component;
  const supplierName = order.supplier?.name ?? order.supplier_name;
  const reasonOptions = (reasons ?? []).map((reason) => ({
    value: reason.id,
    label: reason.title,
  }));
  const pending =
    deliver.isPending || delay.isPending || rejectStage.isPending;
  const remaining = remainingLabel(order.expected_date);
  const overdue = Boolean(order.is_overdue);
  const today = toEnglishDigits(
    new DateObject({ calendar: persian }).format("YYYY/MM/DD")
  );

  const back = () => router.push(`/dashboard/supply-orders/${orderId}`);

  const handleDeliver = () => {
    if (overdue) {
      toast.error("سفارش معوق است؛ تاخیر ثبت کنید یا عدم تامین را اعلام کنید");
      return;
    }
    if (!deliveredDate || !delivererName) {
      toast.error("تاریخ ورود و نام تحویل‌دهنده الزامی است");
      return;
    }
    deliver.mutate(
      {
        id: orderId,
        payload: {
          delivered_date: deliveredDate,
          deliverer_name: delivererName,
          description: description || null,
        },
      },
      {
        onSuccess: () => {
          toast.success("تحویل کالا به انبار اعلام شد");
          back();
        },
        onError: () => toast.error("ثبت تحویل ناموفق بود"),
      }
    );
  };

  const handleCouldnt = () => {
    if (reasonId == null) {
      toast.error("دلیل عدم تامین الزامی است");
      return;
    }
    rejectStage.mutate(
      {
        id: orderId,
        stage: "warehouse_delivery",
        payload: { rejection_reason_id: reasonId, notes: description || null },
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
      <div className="rounded-xl bg-[#7a828a] p-4">
        <h1 className="text-xl font-bold text-white">پیگیری خرید کالا</h1>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-bold text-gray-900">
          ثبت خرید و هماهنگی تحویل به انبار
        </h2>
        <p className="text-xs text-gray-500">
          مشخصات مورد نیاز برای تحویل کالا را ثبت کنید تا انبار برای دریافت کالا
          آماده باشد.
        </p>
      </div>

      <div className="h-px w-full bg-gray-200" />

      <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center gap-2">
          <Badge tone={order.is_overdue ? "red" : "gray"}>
            {order.is_overdue ? "معوق" : "در موعد"}
          </Badge>
          <span className="text-xs text-gray-600">
            موعد تحویل مورد انتظار: {order.expected_date ?? "—"}
          </span>
        </div>
        <span className="text-sm font-bold text-gray-900">
          {remaining ?? "—"}
        </span>
      </div>

      {step === "confirm" && (
        <SectionCard contentClassName="flex flex-col gap-6 p-6">
          <h3 className="border-b border-gray-100 pb-4 text-base font-bold text-gray-900">
            اطلاعات خرید و تعهد تامین
          </h3>

          {component && <SupplyComponentHeader item={component} />}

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
                component?.net_need != null
                  ? `${component.net_need} عدد`
                  : undefined
              }
            />
            <InfoTile
              label="قیمت ادعایی"
              value={money(component?.claimed_price)}
            />
            <InfoTile label="قیمت خالص کل" value={money(order.net_total)} />
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <InfoTile label="مالیات بر ارزش افزوده" value={money(order.tax_amount)} />
            <InfoTile label="قیمت نهایی فاکتور" value={money(order.final_amount)} />
            <InfoTile label="مبلغ پرداخت‌شده" value={money(order.paid_amount)} />
            <InfoTile label="روش پرداخت" value={settlementLabel(order)} />
          </div>

          <div className="flex items-center justify-end gap-4">
            <span className="text-sm font-medium text-gray-800">
              آیا محصول قابل تامین است؟
            </span>
            <label className="flex items-center gap-1.5 text-sm">
              <input
                type="radio"
                name="supplyable"
                checked={supplyable === true}
                disabled={overdue}
                onChange={() => setSupplyable(true)}
              />
              بله
            </label>
            <label className="flex items-center gap-1.5 text-sm">
              <input
                type="radio"
                name="supplyable"
                checked={supplyable === false}
                onChange={() => setSupplyable(false)}
              />
              خیر
            </label>
          </div>
        </SectionCard>
      )}

      {step === "delivered" && (
        <SectionCard contentClassName="flex flex-col gap-6 p-6">
          <h3 className="border-b border-gray-100 pb-4 text-base font-bold text-gray-900">
            ثبت اطلاعات ورود کالا به انبار
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-gray-800">
                تاریخ ورود *
              </span>
              <DateField
                value={deliveredDate}
                onChange={setDeliveredDate}
                placeholder="مثال: ۱۴۰۵/۰۲/۱۲"
                minDate={today}
                maxDate={order.expected_date}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-gray-800">
                نام تحویل دهنده *
              </span>
              <Input
                placeholder="نام و نام خانوادگی"
                value={delivererName}
                onChange={(e) => setDelivererName(e.target.value)}
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-gray-800">
              توضیحات تحویل
            </span>
            <Textarea
              rows={5}
              placeholder="توضیحات تکمیلی تحویل کالا"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
        </SectionCard>
      )}

      {step === "couldnt" && (
        <SectionCard contentClassName="flex flex-col gap-6 p-6">
          <h3 className="border-b border-gray-100 pb-4 text-base font-bold text-gray-900">
            عدم تامین کالا
          </h3>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-gray-800">
              دلیل عدم تامین *
            </span>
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
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-gray-800">توضیحات</span>
            <Textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
        </SectionCard>
      )}

      {step === "delay" && (
        <SectionCard contentClassName="flex flex-col gap-6 p-6">
          <h3 className="border-b border-gray-100 pb-4 text-base font-bold text-gray-900">
            ثبت تاخیر
          </h3>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-gray-800">دلیل تاخیر *</span>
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
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-gray-800">
              تاریخ اعلامی جدید *
            </span>
            <DateField
              value={announcedDate}
              onChange={setAnnouncedDate}
              placeholder="مثال: ۱۴۰۵/۰۲/۱۲"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-gray-800">توضیحات</span>
            <Textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
        </SectionCard>
      )}

      <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
        {step !== "delay" && (
          <Button variant="outline" onClick={() => setStep("delay")}>
            ثبت تاخیر
          </Button>
        )}
        {step === "confirm" && (
          <Button
            variant="default"
            onClick={() =>
              setStep(overdue || supplyable === false ? "couldnt" : "delivered")
            }
          >
            مرحله بعد
          </Button>
        )}
        {step === "delivered" && (
          <Button variant="default" onClick={handleDeliver} disabled={pending}>
            {deliver.isPending ? "در حال ثبت..." : "اعلام تحویل کالا به انبار"}
          </Button>
        )}
        {step === "couldnt" && (
          <Button variant="default" onClick={handleCouldnt} disabled={pending}>
            {rejectStage.isPending ? "در حال ثبت..." : "ثبت عدم تامین"}
          </Button>
        )}
        {step === "delay" && (
          <Button variant="default" onClick={handleDelay} disabled={pending}>
            {delay.isPending ? "در حال ثبت..." : "ثبت تاخیر"}
          </Button>
        )}
      </div>
    </div>
  );
}
