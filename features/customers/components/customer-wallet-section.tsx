"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FilterPills } from "@/components/ui/filter-pills";
import { FormField } from "@/components/ui/form-field";
import { InfoTile } from "@/components/ui/info-tile";
import { SectionCard } from "@/components/ui/section-card";
import { cn, formatPrice } from "@/lib/utils";
import {
  useCustomerWallet,
  useCustomerWalletTransactions,
} from "../hooks/use-customers";
import type { CustomerWalletTransaction } from "../types";

const TYPE_FILTERS = [
  { value: "all", label: "همه" },
  { value: "credit", label: "واریز" },
  { value: "debit", label: "برداشت" },
] as const;

type TypeFilter = (typeof TYPE_FILTERS)[number]["value"];

const PER_PAGE = 15;

function referenceLabel(reference: CustomerWalletTransaction["reference"]) {
  if (!reference) return "—";
  return reference.label ?? `${reference.type} #${reference.id}`;
}

export function CustomerWalletSection({ customerId }: { customerId: number }) {
  const [type, setType] = useState<TypeFilter>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const { data: summary, isLoading: summaryLoading } =
    useCustomerWallet(customerId);
  const { data: ledger, isLoading: ledgerLoading } =
    useCustomerWalletTransactions(customerId, {
      page,
      per_page: PER_PAGE,
      type: type === "all" ? undefined : type,
      from: from || undefined,
      to: to || undefined,
    });

  const rows = ledger?.data ?? [];
  const lastPage = ledger?.meta?.last_page ?? 1;

  return (
    <SectionCard title="کیف پول">
      {summaryLoading ? (
        <div className="flex h-24 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <InfoTile
            label="موجودی فعلی"
            value={`${formatPrice(summary?.balance ?? 0)} ریال`}
          />
          <InfoTile
            label="مجموع واریز"
            value={`${formatPrice(summary?.total_credit ?? 0)} ریال`}
          />
          <InfoTile
            label="مجموع برداشت"
            value={`${formatPrice(summary?.total_debit ?? 0)} ریال`}
          />
          <InfoTile
            label="تعداد تراکنش‌ها"
            value={formatPrice(summary?.transactions_count ?? 0)}
          />
        </div>
      )}

      <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <FilterPills
            options={TYPE_FILTERS}
            value={type}
            onChange={(value) => {
              setType(value);
              setPage(1);
            }}
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <FormField label="از تاریخ" className="w-full sm:w-40">
              <DateField
                value={from}
                onChange={(value) => {
                  setFrom(value);
                  setPage(1);
                }}
                placeholder="از تاریخ"
              />
            </FormField>
            <FormField label="تا تاریخ" className="w-full sm:w-40">
              <DateField
                value={to}
                onChange={(value) => {
                  setTo(value);
                  setPage(1);
                }}
                placeholder="تا تاریخ"
              />
            </FormField>
          </div>
        </div>

        {ledgerLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-400">
            تراکنشی ثبت نشده است.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    تاریخ
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    نوع
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    مبلغ
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    موجودی پس از تراکنش
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    مرجع
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    توضیحات
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    ثبت‌کننده
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const isCredit = row.type === "credit";
                  const signed =
                    row.signed_amount ??
                    (isCredit ? row.amount : -row.amount);
                  return (
                    <tr
                      key={row.id}
                      className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                    >
                      <td className="whitespace-nowrap p-3 text-gray-600">
                        {row.created_at ?? "—"}
                      </td>
                      <td className="p-3">
                        <Badge tone={isCredit ? "green" : "red"}>
                          {row.type_label ?? (isCredit ? "واریز" : "برداشت")}
                        </Badge>
                      </td>
                      <td
                        className={cn(
                          "whitespace-nowrap p-3 font-medium",
                          isCredit ? "text-green-600" : "text-red-600"
                        )}
                      >
                        {signed < 0 ? "-" : "+"}
                        {formatPrice(Math.abs(signed))} ریال
                      </td>
                      <td className="whitespace-nowrap p-3 text-gray-800">
                        {formatPrice(row.balance_after)} ریال
                      </td>
                      <td className="p-3 text-gray-600">
                        {referenceLabel(row.reference)}
                      </td>
                      <td className="p-3 text-gray-600">{row.notes ?? "—"}</td>
                      <td className="p-3 text-gray-600">
                        {row.created_by?.name ?? "سیستم"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {lastPage > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 pt-3 text-xs text-gray-600">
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
      </div>
    </SectionCard>
  );
}
