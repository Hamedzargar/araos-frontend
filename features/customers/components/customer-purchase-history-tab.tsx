"use client";

import { invoiceStatusTone } from "@/features/pre-invoices/types";
import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { SectionCard } from "@/components/ui/section-card";
import { formatPrice } from "@/lib/utils";
import { useCustomerPurchases } from "../hooks/use-customers";
import { customerService } from "../services/customer.service";
import { CustomerProfileTableActions } from "./customer-profile-table-actions";
import { CustomerProfileTablePagination } from "./customer-profile-table-pagination";
import { CustomerPurchaseFilterModal } from "./modals/customer-purchase-filter-modal";

const PER_PAGE = 5;

export function CustomerPurchaseHistoryTab({
  customerId,
}: {
  customerId: number;
}) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string | undefined>();
  const [from, setFrom] = useState<string | undefined>();
  const [to, setTo] = useState<string | undefined>();
  const [filterOpen, setFilterOpen] = useState(false);

  const { data, isLoading } = useCustomerPurchases(customerId, {
    page,
    per_page: PER_PAGE,
    status,
    from,
    to,
  });

  const rows = data?.data ?? [];
  const lastPage = data?.meta?.last_page ?? 1;
  const total = data?.meta?.total ?? 0;

  const handleDownload = async () => {
    try {
      const blob = await customerService.exportPurchases(customerId, {
        status,
        from,
        to,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `customer-${customerId}-purchases.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("خطا در دانلود تاریخچه خرید");
    }
  };

  return (
    <SectionCard
      title="تاریخچه خرید"
      headerStyle="bar"
      contentClassName="p-0"
      action={
        <CustomerProfileTableActions
          onDownload={handleDownload}
          onFilter={() => setFilterOpen(true)}
        />
      }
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
                  کد سفارش
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  شرح سفارش
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  تاریخ
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  کارشناس فروش
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  تعداد
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  مبلغ
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  وضعیت
                </th>
                <th className="w-32 whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  فاکتور
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="p-8 text-center text-sm text-gray-400"
                  >
                    خریدی ثبت نشده است.
                  </td>
                </tr>
              ) : (
                rows.map((purchase) => (
                  <tr
                    key={purchase.id}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td
                      className="whitespace-nowrap p-4 font-mono text-gray-600"
                      dir="ltr"
                    >
                      {purchase.invoice_number}
                    </td>
                    <td className="p-4 text-gray-800">
                      <div>{purchase.order_title}</div>
                      {purchase.order_subtitle && (
                        <div className="text-[11px] text-gray-500">
                          {purchase.order_subtitle}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap p-4 text-gray-600">
                      {purchase.date}
                    </td>
                    <td className="p-4 text-gray-600">
                      {purchase.sales_expert ?? "—"}
                    </td>
                    <td className="p-4 text-gray-600">
                      {formatPrice(purchase.quantity)}
                    </td>
                    <td className="whitespace-nowrap p-4 text-gray-800">
                      {formatPrice(purchase.amount)} ریال
                    </td>
                    <td className="p-4">
                      <Badge
                        tone={invoiceStatusTone(purchase.status)}
                        className="whitespace-nowrap px-4 py-1.5 text-[10px]"
                      >
                        {purchase.status_label ?? purchase.status}
                      </Badge>
                    </td>
                    <td className="p-4 text-center">
                      <Link
                        href={`/dashboard/pre-invoices/${purchase.id}`}
                        className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-1.5 text-[10px] font-bold text-gray-700 transition-colors hover:bg-gray-50"
                      >
                        مشاهده فاکتور
                      </Link>
                    </td>
                  </tr>
                ))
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

      {filterOpen && (
        <CustomerPurchaseFilterModal
          onClose={() => setFilterOpen(false)}
          status={status}
          from={from}
          to={to}
          onApply={(filters) => {
            setStatus(filters.status);
            setFrom(filters.from);
            setTo(filters.to);
            setPage(1);
          }}
        />
      )}
    </SectionCard>
  );
}
