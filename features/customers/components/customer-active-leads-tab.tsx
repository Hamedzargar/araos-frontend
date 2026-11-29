"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";
import { Progress } from "@/components/ui/progress";
import { SectionCard } from "@/components/ui/section-card";
import { cn } from "@/lib/utils";
import { useCustomerActiveLeads } from "../hooks/use-customers";
import { CustomerProfileTableActions } from "./customer-profile-table-actions";
import { CustomerProfileTablePagination } from "./customer-profile-table-pagination";

const PER_PAGE = 5;

const STATUS_BADGE_CLASSES: Record<string, string> = {
  slate: "border-slate-200 bg-slate-50 text-slate-700",
  blue: "border-blue-200 bg-blue-50 text-blue-700",
  purple: "border-purple-200 bg-purple-50 text-purple-700",
  amber: "border-amber-200 bg-amber-50 text-amber-700",
  green: "border-green-200 bg-green-50 text-green-700",
  red: "border-red-200 bg-red-50 text-red-700",
  gray: "border-gray-200 bg-gray-100 text-gray-700",
};

const SOURCE_BADGE_CLASSES: Record<string, string> = {
  blue: "border-blue-100 bg-blue-50 text-blue-700",
  green: "border-green-100 bg-green-50 text-green-700",
  orange: "border-orange-100 bg-orange-50 text-orange-700",
  indigo: "border-indigo-100 bg-indigo-50 text-indigo-700",
  purple: "border-purple-100 bg-purple-50 text-purple-700",
  red: "border-red-100 bg-red-50 text-red-700",
  amber: "border-amber-100 bg-amber-50 text-amber-700",
  slate: "border-slate-100 bg-slate-50 text-slate-700",
  gray: "border-gray-200 bg-gray-100 text-gray-700",
};

function progressTone(progress: number): "green" | "orange" | "red" {
  if (progress >= 70) return "green";
  if (progress >= 40) return "orange";
  return "red";
}

export function CustomerActiveLeadsTab({
  customerId,
}: {
  customerId: number;
}) {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useCustomerActiveLeads(customerId, {
    page,
    per_page: PER_PAGE,
    active: true,
  });

  const rows = data?.data ?? [];
  const lastPage = data?.meta?.last_page ?? 1;
  const total = data?.meta?.total ?? 0;

  return (
    <SectionCard
      title="لیدهای فعال"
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
                  شناسه یکتای لید
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  کانال ورودی
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  کارشناس
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  وضعیت فعلی
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  درصد پیشرفت
                </th>
                <th className="w-32 whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  جزییات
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
                    لیدی یافت نشد.
                  </td>
                </tr>
              ) : (
                rows.map((lead) => {
                  const statusTone = lead.status_tone ?? "slate";
                  const sourceTone = lead.input_source_tone ?? "gray";

                  return (
                    <tr
                      key={lead.id}
                      className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                    >
                      <td
                        className="whitespace-nowrap p-4 font-mono text-gray-600"
                        dir="ltr"
                      >
                        {lead.lead_code}
                      </td>
                      <td className="p-4">
                        <Badge
                          tone="gray"
                          className={cn(
                            "px-3 py-1 text-[10px]",
                            SOURCE_BADGE_CLASSES[sourceTone] ??
                              SOURCE_BADGE_CLASSES.gray
                          )}
                        >
                          {lead.input_source ?? "—"}
                        </Badge>
                      </td>
                      <td className="p-4 text-gray-800">
                        {lead.expert ?? "—"}
                      </td>
                      <td className="p-4">
                        <Badge
                          tone="gray"
                          className={cn(
                            "px-3 py-1 text-[10px]",
                            STATUS_BADGE_CLASSES[statusTone] ??
                              STATUS_BADGE_CLASSES.slate
                          )}
                        >
                          {lead.status_label}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <Progress
                            value={lead.progress}
                            tone={progressTone(lead.progress)}
                            className="h-1.5 max-w-[100px] flex-1"
                          />
                          <span className="text-[10px] text-gray-500">
                            {lead.progress}٪
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <LinkButton
                          href={`/dashboard/marketing/leads/${lead.id}`}
                          variant="outline"
                          size="sm"
                          className="border-gray-300 px-4 py-1.5 text-[10px] font-bold"
                        >
                          مشاهده جزییات
                        </LinkButton>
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
