"use client";

// features/deliveries/components/delivery-detail-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { InfoTile } from "@/components/ui/info-tile";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/ui/section-card";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage, formatPrice } from "@/lib/utils";
import {
  canManageDeliveries,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useDelivery, useDeliveryMutations } from "../hooks/use-deliveries";

export function DeliveryDetailPage({ invoiceId }: { invoiceId: number }) {
  const router = useRouter();
  const { data: order, isLoading } = useDelivery(invoiceId);
  const { deliver } = useDeliveryMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageDeliveries(permissions);
  const [receiverName, setReceiverName] = useState("");
  const [notes, setNotes] = useState("");

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) return null;

  const back = () => router.push("/dashboard/deliveries");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!receiverName.trim()) {
      toast.error("نام تحویل‌گیرنده الزامی است");
      return;
    }
    deliver.mutate(
      {
        invoiceId,
        payload: {
          receiver_name: receiverName.trim(),
          notes: notes || null,
        },
      },
      {
        onSuccess: () => toast.success("تحویل به مشتری ثبت شد"),
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "ثبت تحویل ناموفق بود")),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <SectionCard contentClassName="p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" aria-label="بازگشت" onClick={back}>
              <ArrowRight className="h-4 w-4" />
            </Button>
            <div className="text-right">
              <h1 className="text-base font-bold text-gray-900">
                تحویل سفارش {order.pre_invoice_code ?? `#${order.id}`}
              </h1>
              <p className="text-xs text-gray-500">
                {order.customer?.legal_name ?? "—"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone={order.status === "delivered" ? "green" : "amber"}>
              {order.status_label ?? order.status}
            </Badge>
            {order.is_delayed && (
              <Badge tone="red">
                تاخیر
                {order.delay_cause_label ? ` — ${order.delay_cause_label}` : ""}
                {order.delayed_delivery_date
                  ? ` (تحویل ${order.delayed_delivery_date})`
                  : ""}
              </Badge>
            )}
          </div>
        </div>
      </SectionCard>

      <SectionCard contentClassName="flex flex-col gap-4 p-6">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <InfoTile
            label="تعداد سفارش"
            value={`${order.order_quantity} عدد`}
          />
          <InfoTile
            label="تعداد تولید"
            value={`${order.production_quantity} عدد`}
          />
          <InfoTile
            label="بچ‌های تکمیل‌شده"
            value={`${order.completed_batches_count} از ${order.batches_count}`}
          />
          <InfoTile
            label="تحویل‌شده به واحد تحویل"
            value={`${order.delivered_to_delivery_count} از ${order.batches_count}`}
          />
          <InfoTile
            label="پیشرفت"
            value={
              order.progress ??
              `${order.delivered_to_delivery_count}/${order.batches_count}`
            }
          />
          <InfoTile
            label="وضعیت پرداخت"
            value={
              <Badge tone={order.fully_paid ? "green" : "amber"}>
                {order.fully_paid ? "پرداخت کامل" : "مانده پرداخت"}
              </Badge>
            }
          />
          <InfoTile
            label="مانده پرداخت"
            value={`${formatPrice(order.remaining_amount ?? 0)} ریال`}
          />
        </div>
      </SectionCard>

      {order.ready_batches?.length ? (
        <SectionCard title="بچ‌های آماده تحویل" headerStyle="bar">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="whitespace-nowrap p-3 font-bold text-gray-800">
                    بچ
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-800">
                    تعداد
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-800">
                    تکمیل
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-800">
                    ارسال به واحد تحویل
                  </th>
                </tr>
              </thead>
              <tbody>
                {order.ready_batches.map((batch) => (
                  <tr
                    key={batch.id}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="whitespace-nowrap p-3">#{batch.id}</td>
                    <td className="whitespace-nowrap p-3">
                      {batch.quantity} عدد
                    </td>
                    <td className="whitespace-nowrap p-3">
                      {batch.completed_at ?? "—"}
                    </td>
                    <td className="whitespace-nowrap p-3">
                      {batch.delivered_to_delivery_at ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      ) : null}

      {order.delivery ? (
        <>
          <SectionCard title="اطلاعات تحویل" headerStyle="bar">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                <InfoTile
                  label="تحویل‌گیرنده"
                  value={order.delivery.receiver_name}
                />
                <InfoTile
                  label="تعداد تحویل"
                  value={`${order.delivery.quantity} عدد`}
                />
                <InfoTile
                  label="تاریخ تحویل"
                  value={order.delivery.delivered_at}
                />
                <InfoTile
                  label="ثبت‌کننده"
                  value={order.delivery.created_by?.name}
                />
              </div>
              {order.delivery.notes && (
                <p className="text-xs text-gray-600">{order.delivery.notes}</p>
              )}
            </div>
          </SectionCard>
        </>
      ) : order.can_deliver && canManage ? (
        <SectionCard title="ثبت تحویل" headerStyle="bar">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField label="نام تحویل‌گیرنده *">
              <Input
                value={receiverName}
                onChange={(event) => setReceiverName(event.target.value)}
                placeholder="نام و نام خانوادگی"
              />
            </FormField>
            <FormField label="توضیحات">
              <Textarea
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="توضیحات..."
              />
            </FormField>
            <div className="flex justify-end">
              <Button
                type="submit"
                variant="default"
                disabled={deliver.isPending || !receiverName.trim()}
              >
                {deliver.isPending
                  ? "در حال ثبت..."
                  : "ثبت تحویل به مشتری"}
              </Button>
            </div>
          </form>
        </SectionCard>
      ) : order.can_deliver ? (
        <Alert tone="info" title="دسترسی ثبت تحویل">
          شما مجوز ثبت تحویل ندارید.
        </Alert>
      ) : (
        <Alert tone="warning" title="تحویل امکان‌پذیر نیست">
          {order.blocked_reason ?? "شرایط تحویل کامل نشده است."}
        </Alert>
      )}
    </div>
  );
}
