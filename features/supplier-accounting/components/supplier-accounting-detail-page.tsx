"use client";

// features/supplier-accounting/components/supplier-accounting-detail-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterPills } from "@/components/ui/filter-pills";
import { InfoTile } from "@/components/ui/info-tile";
import { SectionCard } from "@/components/ui/section-card";
import { Tabs } from "@/components/ui/tabs";
import { formatPrice } from "@/lib/utils";
import {
  useSupplierAccountingDetail,
  useSupplierCredits,
} from "../hooks/use-supplier-accounting";
import type {
  SupplierAccountingOrder,
  SupplierCredit,
  SupplierOrderStatusFilter,
  SupplierSettlementMethod,
} from "../types";
import { ApplyCreditModal } from "./apply-credit-modal";
import { SupplierAccountingOrderDrawer } from "./supplier-accounting-order-drawer";

const PER_PAGE = 15;

const SETTLEMENT_TABS = [
  { key: "cash", label: "نقدی" },
  { key: "credit", label: "اعتباری/مدت‌دار" },
] as const;

const STATUS_FILTERS = [
  { value: "all", label: "همه" },
  { value: "with_balance", label: "مانده‌دار" },
  { value: "overdue", label: "معوق" },
  { value: "settled", label: "تسویه‌شده" },
] as const;

function money(value: number | null | undefined) {
  return `${formatPrice(value ?? 0)} ریال`;
}

function orderStatusTone(status: string) {
  if (status === "settled") return "green" as const;
  if (status === "overdue") return "red" as const;
  if (status === "with_balance") return "amber" as const;
  return "gray" as const;
}

function creditStatusTone(status: string) {
  if (status === "open") return "blue" as const;
  if (status === "used") return "green" as const;
  return "gray" as const;
}

export function SupplierAccountingDetailPage({
  supplierId,
}: {
  supplierId: number;
}) {
  const router = useRouter();
  const [settlementMethod, setSettlementMethod] =
    useState<SupplierSettlementMethod>("cash");
  const [status, setStatus] = useState<SupplierOrderStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [applyCredit, setApplyCredit] = useState<SupplierCredit | null>(null);

  const { data: detail, isLoading } = useSupplierAccountingDetail(supplierId, {
    settlement_method: settlementMethod,
    status,
    page,
    per_page: PER_PAGE,
  });
  const { data: credits } = useSupplierCredits(supplierId);

  const supplier = detail?.data.supplier;
  const summary = detail?.data.summary;
  const orders = detail?.data.orders ?? [];
  const lastPage = detail?.meta?.last_page ?? 1;

  const changeTab = (next: SupplierSettlementMethod) => {
    setSettlementMethod(next);
    setPage(1);
  };

  const changeStatus = (next: SupplierOrderStatusFilter) => {
    setStatus(next);
    setPage(1);
  };

  if (isLoading && !detail) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <PageHeader
        title={supplier?.name ?? "حساب تامین‌کننده"}
        description={supplier?.legal_name ?? "خرید، پرداخت، بدهی و اعتبار"}
      >
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowRight className="h-4 w-4" />
          بازگشت
        </Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <InfoTile label="کل خرید" value={money(summary?.total_purchase)} />
        <InfoTile label="پرداخت‌شده" value={money(summary?.total_paid)} />
        <InfoTile label="بدهی" value={money(summary?.total_debt)} />
        <InfoTile label="خرید باز" value={money(summary?.open_purchase)} />
        <InfoTile label="اعتبار" value={money(summary?.credit_balance)} />
        <InfoTile
          label="سفارش‌های باز"
          value={summary?.open_orders_count ?? 0}
        />
      </div>

      <SectionCard contentClassName="p-0">
        <Tabs
          items={SETTLEMENT_TABS}
          value={settlementMethod}
          onChange={changeTab}
        />

        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <FilterPills
            options={STATUS_FILTERS}
            value={status}
            onChange={changeStatus}
          />
          <span className="text-xs text-gray-500">
            {detail?.meta?.total ?? 0} سفارش
          </span>
        </div>

        {orders.length === 0 ? (
          <p className="py-12 text-center text-sm text-gray-400">
            سفارشی یافت نشد.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    سفارش
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    کالا
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    مبلغ فاکتور
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    درخواستی
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    پرداخت‌شده
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    پرداخت نقدی
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    مانده
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    وضعیت
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    وضعیت سفارش
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    سررسید
                  </th>
                  <th className="whitespace-nowrap p-3 text-center font-bold text-gray-900">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order: SupplierAccountingOrder) => (
                  <tr
                    key={order.id}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td className="whitespace-nowrap p-3 text-gray-800">
                      <div className="flex items-center gap-2">
                        <span>#{order.id}</span>
                        {order.is_complementary && (
                          <Badge tone="blue">مکمل</Badge>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-gray-800">
                      <div className="flex flex-col gap-0.5">
                        <span>{order.product?.name ?? "—"}</span>
                        {order.product?.sku && (
                          <span className="text-xs text-gray-400" dir="ltr">
                            {order.product.sku}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap p-3 text-gray-800">
                      {money(order.invoice_amount)}
                    </td>
                    <td className="whitespace-nowrap p-3 text-gray-600">
                      {money(order.requested_amount)}
                    </td>
                    <td className="whitespace-nowrap p-3 text-gray-600">
                      {money(order.paid_amount)}
                    </td>
                    <td className="whitespace-nowrap p-3 text-gray-600">
                      {money(order.paid_money_amount)}
                    </td>
                    <td className="whitespace-nowrap p-3 font-medium text-gray-900">
                      {money(order.remaining_amount)}
                    </td>
                    <td className="p-3">
                      <Badge tone={orderStatusTone(order.status)}>
                        {order.status_label ?? order.status}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap p-3 text-gray-600">
                      {order.supply_order_status_label ??
                        order.supply_order_status ??
                        "—"}
                    </td>
                    <td className="whitespace-nowrap p-3 text-gray-600">
                      <div className="flex items-center gap-2">
                        {order.due_date ?? "—"}
                        {order.is_overdue && <Badge tone="red">معوق</Badge>}
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <ActionIcon
                        icon={Eye}
                        label="جزئیات"
                        tone="blue"
                        onClick={() => setSelectedOrderId(order.id)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {lastPage > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 text-xs text-gray-600">
            <span>
              صفحه <span className="font-medium text-gray-900">{page}</span> از{" "}
              <span className="font-medium text-gray-900">{lastPage}</span>
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                قبلی
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= lastPage}
                onClick={() =>
                  setPage((current) => Math.min(lastPage, current + 1))
                }
              >
                بعدی
              </Button>
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="اعتبارات تامین‌کننده"
        headerStyle="bar"
        action={
          <span className="text-xs text-gray-600">
            اعتبار باقی‌مانده:{" "}
            <span className="font-bold text-gray-900">
              {money(credits?.credit_balance)}
            </span>
          </span>
        }
        contentClassName="p-0"
      >
        {!credits?.credits?.length ? (
          <p className="p-6 text-center text-sm text-gray-400">
            اعتباری ثبت نشده است.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    مبلغ
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    باقی‌مانده
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    وضعیت
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    سفارش مبدأ
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    توضیحات
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    تاریخ
                  </th>
                  <th className="whitespace-nowrap p-3 text-center font-bold text-gray-900">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody>
                {credits.credits.map((credit) => (
                  <tr
                    key={credit.id}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="whitespace-nowrap p-3 text-gray-800">
                      {money(credit.amount)}
                    </td>
                    <td className="whitespace-nowrap p-3 text-gray-800">
                      {money(credit.remaining_amount)}
                    </td>
                    <td className="p-3">
                      <Badge tone={creditStatusTone(credit.status)}>
                        {credit.status_label ?? credit.status}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap p-3 text-gray-600">
                      {credit.source_supply_order_id
                        ? `#${credit.source_supply_order_id}`
                        : "—"}
                    </td>
                    <td className="p-3 text-gray-600">
                      {credit.notes ?? "—"}
                    </td>
                    <td className="whitespace-nowrap p-3 text-gray-600">
                      {credit.created_at ?? "—"}
                    </td>
                    <td className="p-3 text-center">
                      {credit.status === "open" &&
                      credit.remaining_amount > 0 ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setApplyCredit(credit)}
                        >
                          اعمال اعتبار
                        </Button>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <SupplierAccountingOrderDrawer
        supplierId={supplierId}
        orderId={selectedOrderId}
        open={selectedOrderId != null}
        onClose={() => setSelectedOrderId(null)}
      />

      <ApplyCreditModal
        key={applyCredit?.id ?? "none"}
        open={applyCredit != null}
        onClose={() => setApplyCredit(null)}
        supplierId={supplierId}
        credit={applyCredit}
      />
    </div>
  );
}
