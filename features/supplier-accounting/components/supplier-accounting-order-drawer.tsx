"use client";

// features/supplier-accounting/components/supplier-accounting-order-drawer.tsx
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Drawer } from "@/components/ui/drawer";
import { InfoTile } from "@/components/ui/info-tile";
import { SectionCard } from "@/components/ui/section-card";
import { formatPrice } from "@/lib/utils";
import { useSupplierAccountingOrder } from "../hooks/use-supplier-accounting";

function money(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

const PAYMENT_ORDER_TONE: Record<
  string,
  "gray" | "green" | "red" | "amber"
> = {
  pending: "amber",
  paid: "green",
  cancelled: "gray",
  rejected: "red",
};

export function SupplierAccountingOrderDrawer({
  supplierId,
  orderId,
  open,
  onClose,
}: {
  supplierId: number;
  orderId: number | null;
  open: boolean;
  onClose: () => void;
}) {
  const { data: order, isLoading } = useSupplierAccountingOrder(
    supplierId,
    orderId,
    open
  );

  return (
    <Drawer
      open={open}
      onClose={onClose}
      size="lg"
      title={`جزئیات سفارش تامین${orderId ? ` #${orderId}` : ""}`}
    >
      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : !order ? (
        <p className="py-8 text-center text-sm text-gray-400">
          سفارش یافت نشد.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {order.overall_status_label && (
              <Badge tone="blue">{order.overall_status_label}</Badge>
            )}
            {order.settlement_method && (
              <Badge tone="gray">
                {order.settlement_method === "credit"
                  ? "اعتباری/مدت‌دار"
                  : "نقدی"}
              </Badge>
            )}
            {order.is_delayed && <Badge tone="red">تاخیر</Badge>}
            {order.has_discrepancy && <Badge tone="amber">مغایرت</Badge>}
            {order.label && order.label !== "normal" && (
              <Badge tone={order.label === "delayed" ? "amber" : "blue"}>
                {order.label_label ?? order.label}
              </Badge>
            )}
          </div>

          <div className="text-sm text-gray-700">
            {order.component?.product?.name ?? "—"}
            {order.component?.product?.sku && (
              <span className="mr-2 text-xs text-gray-400" dir="ltr">
                {order.component.product.sku}
              </span>
            )}
          </div>

          <SectionCard title="مبالغ" headerStyle="bar">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoTile
                label="مبلغ فاکتور"
                value={money(order.document_amount)}
              />
              <InfoTile
                label="مبلغ درخواستی"
                value={money(order.requested_amount)}
              />
              <InfoTile label="پرداخت‌شده" value={money(order.paid_amount)} />
              <InfoTile
                label="پرداخت دستورها"
                value={money(order.paid_order_amount)}
              />
              <InfoTile
                label="کل قابل پرداخت"
                value={money(order.total_payable_amount)}
              />
              <InfoTile
                label="پرداخت‌نشده"
                value={money(order.unpaid_amount)}
              />
            </div>
          </SectionCard>

          <SectionCard title="درخواست پرداخت" headerStyle="bar">
            {order.request ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InfoTile
                  label="وضعیت"
                  value={
                    <Badge
                      tone={
                        order.request.status === "approved"
                          ? "green"
                          : order.request.status === "rejected"
                            ? "red"
                            : "gray"
                      }
                    >
                      {order.request.status_label ?? order.request.status}
                    </Badge>
                  }
                />
                <InfoTile
                  label="مبلغ فاکتور"
                  value={money(order.request.document_amount)}
                />
                <InfoTile
                  label="مبلغ درخواستی"
                  value={money(order.request.requested_amount)}
                />
                <InfoTile
                  label="مبلغ سیستمی"
                  value={money(order.request.system_amount)}
                />
              </div>
            ) : (
              <p className="text-sm text-gray-500">درخواستی ثبت نشده است.</p>
            )}
          </SectionCard>

          <SectionCard
            title="دستورهای پرداخت"
            headerStyle="bar"
            contentClassName="p-0"
          >
            {order.payment_orders?.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-white">
                      <th className="p-3 font-bold text-gray-900">وضعیت</th>
                      <th className="p-3 text-center font-bold text-gray-900">
                        مبلغ
                      </th>
                      <th className="p-3 text-center font-bold text-gray-900">
                        روش
                      </th>
                      <th className="p-3 text-center font-bold text-gray-900">
                        سررسید
                      </th>
                      <th className="p-3 text-center font-bold text-gray-900">
                        پرداخت
                      </th>
                      <th className="p-3 text-center font-bold text-gray-900">
                        تایید تامین
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.payment_orders.map((paymentOrder) => (
                      <tr
                        key={paymentOrder.id}
                        className="border-b border-gray-100 last:border-0"
                      >
                        <td className="p-3">
                          <Badge
                            tone={
                              PAYMENT_ORDER_TONE[
                                paymentOrder.status ?? ""
                              ] ?? "gray"
                            }
                          >
                            {paymentOrder.status_label ??
                              paymentOrder.status ??
                              "—"}
                          </Badge>
                        </td>
                        <td className="p-3 text-center text-gray-800">
                          {money(paymentOrder.amount)}
                        </td>
                        <td className="p-3 text-center text-gray-600">
                          {paymentOrder.method_label ??
                            paymentOrder.method ??
                            "—"}
                        </td>
                        <td className="p-3 text-center text-gray-600">
                          {paymentOrder.due_date ?? "—"}
                        </td>
                        <td className="p-3 text-center text-gray-600">
                          {paymentOrder.paid_at ?? "—"}
                        </td>
                        <td className="p-3 text-center text-gray-600">
                          {paymentOrder.supplier_approved_at ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="p-4 text-sm text-gray-500">
                دستور پرداختی ثبت نشده است.
              </p>
            )}
          </SectionCard>

          <SectionCard title="مراحل سفارش" headerStyle="bar">
            <div className="flex flex-col gap-2">
              {(order.stages ?? []).map((stage) => (
                <div
                  key={stage.key}
                  className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 p-3 text-xs"
                >
                  <span className="font-medium text-gray-800">
                    {stage.label}
                  </span>
                  <div className="flex items-center gap-2">
                    {stage.badge && <Badge tone="amber">{stage.badge}</Badge>}
                    <Badge
                      tone={
                        stage.status === "done"
                          ? "green"
                          : stage.status === "rejected"
                            ? "red"
                            : stage.status === "in_progress"
                              ? "blue"
                              : "gray"
                      }
                    >
                      {stage.stage_status_label ??
                        stage.status_label ??
                        stage.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}
    </Drawer>
  );
}
