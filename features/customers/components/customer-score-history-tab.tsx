"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { SectionCard } from "@/components/ui/section-card";
import { formatPrice } from "@/lib/utils";
import { useCustomerScores } from "../hooks/use-customers";
import { CustomerProfileTableActions } from "./customer-profile-table-actions";
import { CustomerProfileTablePagination } from "./customer-profile-table-pagination";

const PER_PAGE = 5;

function scoreLabel(score: number) {
  if (score >= 7.5) {
    return { label: "رضایت بالا", className: "text-green-600" };
  }
  if (score >= 5) {
    return { label: "رضایت متوسط", className: "text-amber-600" };
  }
  return { label: "رضایت پایین", className: "text-red-600" };
}

export function CustomerScoreHistoryTab({
  customerId,
}: {
  customerId: number;
}) {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useCustomerScores(customerId, {
    page,
    per_page: PER_PAGE,
  });

  const rows = data?.data ?? [];
  const lastPage = data?.meta?.last_page ?? 1;
  const total = data?.meta?.total ?? 0;

  return (
    <SectionCard
      title="تاریخچه امتیازها"
      headerStyle="bar"
      contentClassName="p-0"
      action={<CustomerProfileTableActions />}
    >
      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : (
        <div className="overflow-x-auto bg-white">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-white">
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  شماره فاکتور
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  شرح سفارش
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  تاریخ
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  تعداد
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  مبلغ
                </th>
                <th className="w-32 whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  امتیاز
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center text-sm text-gray-400"
                  >
                    امتیازی ثبت نشده است.
                  </td>
                </tr>
              ) : (
                rows.map((entry) => {
                  const label = scoreLabel(entry.score);

                  return (
                    <tr
                      key={entry.id}
                      className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                    >
                      <td
                        className="whitespace-nowrap p-4 font-mono text-gray-600"
                        dir="ltr"
                      >
                        {entry.invoice_number ?? "—"}
                      </td>
                      <td className="p-4 text-gray-800">
                        <div>{entry.order_title}</div>
                        {entry.order_subtitle && (
                          <div className="text-[11px] text-gray-500">
                            {entry.order_subtitle}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap p-4 text-gray-600">
                        {entry.date}
                      </td>
                      <td className="p-4 text-gray-600">
                        {formatPrice(entry.quantity)}
                      </td>
                      <td className="whitespace-nowrap p-4 text-gray-800">
                        {formatPrice(entry.amount)} ریال
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex flex-col items-center justify-center gap-0.5">
                          <span className="font-mono text-sm font-bold text-gray-900">
                            {entry.score.toFixed(1)}
                          </span>
                          <span className={`text-[10px] ${label.className}`}>
                            {label.label}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      <CustomerProfileTablePagination
        page={page}
        lastPage={lastPage}
        shown={rows.length}
        total={total}
        onPageChange={setPage}
      />
    </SectionCard>
  );
}
