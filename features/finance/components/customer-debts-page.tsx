// features/finance/components/customer-debts-page.tsx
"use client";

import { Fragment, useState } from "react";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/ui/info-row";
import { InfoTile } from "@/components/ui/info-tile";
import { Modal } from "@/components/ui/modal";
import { SectionCard } from "@/components/ui/section-card";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { formatPrice } from "@/lib/utils";
import { useCustomerDebt, useCustomerDebts } from "../hooks/use-customer-debts";
import type { CustomerDebtRow } from "../types";

const BREADCRUMBS = [
  { label: "داشبورد", href: "/dashboard" },
  { label: "واحد مالی" },
  { label: "بدهی‌های مشتریان" },
];

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: "در انتظار",
  paid: "پرداخت شده",
  rejected: "رد شده",
  bounced: "برگشتی",
  overdue: "معوق",
  cancelled: "لغو شده",
};

function money(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

function orderStatusTone(
  status: string
): "green" | "amber" | "red" | "gray" | "blue" {
  switch (status) {
    case "completed":
      return "green";
    case "cancelled":
      return "red";
    case "pre_invoice":
      return "amber";
    case "finance_approved":
      return "blue";
    default:
      return "gray";
  }
}

function paymentStatusTone(
  status?: string
): "green" | "amber" | "red" | "gray" {
  if (status === "paid") return "green";
  if (status === "pending") return "amber";
  if (status === "rejected" || status === "bounced" || status === "overdue")
    return "red";
  return "gray";
}

export function CustomerDebtsPage() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const {
    page,
    perPage,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    handlePaginationChange,
  } = useDataTableParams({ defaultPageSize: 10 });

  const { data, isLoading } = useCustomerDebts({
    search: searchQuery,
    page,
    per_page: perPage,
  });
  const { data: detail, isLoading: detailLoading } = useCustomerDebt(
    selectedId ?? 0
  );

  const rows = data?.data ?? [];
  const meta = data?.meta;
  const lastPage = meta?.last_page ?? 1;
  const customer = detail?.customer;
  const orders = customer?.orders ?? [];

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
        <Breadcrumbs items={BREADCRUMBS} />
        <div className="mt-4 flex flex-col gap-2">
          <h1 className="text-right text-xl font-bold text-gray-900">
            بدهی‌های مشتریان
          </h1>
          <p className="text-right text-xs text-gray-500">
            نمای مشتری‌محور بدهی‌ها و موجودی کیف پول.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">لیست بدهی‌ها</h2>
          <DataTableSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="جستجوی مشتری..."
          />
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : rows.length === 0 ? (
          <p className="py-16 text-center text-sm text-gray-400">
            موردی یافت نشد.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    مشتری
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    تعداد سفارش
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    کل بدهی
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    آخرین پرداخت
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    موجودی کیف پول
                  </th>
                  <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row: CustomerDebtRow) => (
                  <tr
                    key={row.customer.id}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td className="p-4 text-gray-800">{row.customer.name}</td>
                    <td className="p-4 text-gray-600">
                      {formatPrice(row.orders_count)}
                    </td>
                    <td className="p-4 font-medium text-gray-900">
                      {money(row.total_debt)}
                    </td>
                    <td className="p-4 text-gray-600">
                      {row.last_payment_date ?? "—"}
                    </td>
                    <td className="p-4 text-gray-600">
                      {money(row.wallet_balance)}
                    </td>
                    <td className="p-4 text-center">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedId(row.customer.id)}
                      >
                        جزییات
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {lastPage > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 pt-4 text-xs text-gray-600">
            <span>
              صفحه <span className="font-medium text-gray-900">{page}</span> از{" "}
              <span className="font-medium text-gray-900">{lastPage}</span>
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() =>
                  handlePaginationChange({
                    ...pagination,
                    pageIndex: pagination.pageIndex - 1,
                  })
                }
              >
                قبلی
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= lastPage}
                onClick={() =>
                  handlePaginationChange({
                    ...pagination,
                    pageIndex: pagination.pageIndex + 1,
                  })
                }
              >
                بعدی
              </Button>
            </div>
          </div>
        )}
      </div>

      <Modal
        open={selectedId != null}
        onClose={() => setSelectedId(null)}
        title="جزییات بدهی مشتری"
        size="full"
      >
        {detailLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : customer ? (
          <div className="flex flex-col gap-4">
            <SectionCard title="مشتری" headerStyle="bar">
              <InfoRow label="نام" value={customer.name} />
              <InfoRow label="نام حقوقی" value={customer.legal_name} />
              <InfoRow label="نام تجاری" value={customer.trade_name} />
              <InfoRow label="شناسه ملی" value={customer.national_id} />
              <InfoRow
                label="موجودی کیف پول"
                value={money(customer.wallet?.balance ?? 0)}
              />
            </SectionCard>

            <SectionCard title="خلاصه بدهی" headerStyle="bar">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <InfoTile
                  label="تعداد سفارش"
                  value={formatPrice(customer.summary.orders_count)}
                />
                <InfoTile
                  label="کل بدهی"
                  value={money(customer.summary.total_debt)}
                />
                <InfoTile
                  label="آخرین پرداخت"
                  value={customer.summary.last_payment_date ?? "—"}
                />
              </div>
            </SectionCard>

            <SectionCard
              title="سفارش‌ها"
              headerStyle="bar"
              contentClassName="p-0"
            >
              {orders.length === 0 ? (
                <p className="py-10 text-center text-sm text-gray-400">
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
                          شماره سفارش
                        </th>
                        <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                          کد پیش‌فاکتور
                        </th>
                        <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                          وضعیت
                        </th>
                        <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                          مبلغ کل
                        </th>
                        <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                          پرداخت شده
                        </th>
                        <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                          بدهی
                        </th>
                        <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                          جریمه لغو
                        </th>
                        <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                          تاریخ ثبت
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <Fragment key={order.order_id}>
                          <tr className="border-b border-gray-100">
                            <td
                              className="p-3 font-mono text-gray-800"
                              dir="ltr"
                            >
                              {order.order_id}
                            </td>
                            <td
                              className="p-3 font-mono text-gray-600"
                              dir="ltr"
                            >
                              {order.order_number}
                            </td>
                            <td
                              className="p-3 font-mono text-gray-500"
                              dir="ltr"
                            >
                              {order.pre_invoice_code ?? "—"}
                            </td>
                            <td className="p-3">
                              <Badge tone={orderStatusTone(order.status)}>
                                {order.status_label ?? order.status}
                              </Badge>
                            </td>
                            <td className="p-3 text-gray-800">
                              {money(order.total)}
                            </td>
                            <td className="p-3 text-gray-600">
                              {money(order.paid_amount)}
                            </td>
                            <td className="p-3 font-bold text-gray-900">
                              {money(order.debt_amount)}
                            </td>
                            <td className="p-3 text-gray-600">
                              {money(order.cancellation_penalty)}
                            </td>
                            <td className="p-3 text-gray-600">
                              {order.created_at ?? "—"}
                            </td>
                          </tr>
                          {order.payments.length > 0 && (
                            <tr className="border-b border-gray-100 bg-gray-50/60">
                              <td colSpan={9} className="p-3">
                                <div className="flex flex-col gap-2">
                                  <span className="text-[11px] font-bold text-gray-600">
                                    پرداخت‌ها
                                  </span>
                                  <div className="flex flex-wrap gap-2">
                                    {order.payments.map((payment) => (
                                      <span
                                        key={payment.id}
                                        className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] text-gray-600"
                                      >
                                        <span className="font-medium text-gray-800">
                                          {money(payment.amount)}
                                        </span>
                                        <span>
                                          {payment.method_label ??
                                            payment.method}
                                        </span>
                                        <Badge
                                          tone={paymentStatusTone(
                                            payment.status
                                          )}
                                          className="text-[10px]"
                                        >
                                          {payment.status_label ??
                                            (payment.status
                                              ? (PAYMENT_STATUS_LABELS[
                                                  payment.status
                                                ] ?? payment.status)
                                              : "—")}
                                        </Badge>
                                        {payment.payment_date && (
                                          <span>{payment.payment_date}</span>
                                        )}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SectionCard>
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-gray-400">
            اطلاعاتی یافت نشد.
          </p>
        )}
      </Modal>
    </div>
  );
}
