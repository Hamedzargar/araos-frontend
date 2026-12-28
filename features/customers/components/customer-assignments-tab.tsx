"use client";

import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SectionCard } from "@/components/ui/section-card";
import {
  LEAD_STAGES,
  ORGANIZATIONAL_UNITS,
  enumLabel,
} from "@/lib/enums";
import { useCustomerAssignments } from "../hooks/use-customers";

const ROLE_LABELS: Record<string, string> = {
  prospector: "پرواسپکتور",
  negotiator: "مذاکره‌کننده",
  crm_specialist: "کارشناس CRM",
  team_lead: "تیم لید مارکتینگ",
};

// sady: ترجمه کامل مقادیر released_reason بک‌اند به برچسب مفهوم
const RELEASE_LABELS: Record<string, string> = {
  sla: "انقضای مهلت SLA",
  handoff: "تحویل به فروش",
  manual: "آزادسازی دستی",
  reassigned: "تغییر مسئول (تخصیص مجدد)",
  no_show: "عدم حضور در جلسه",
  terminal: "پایان فرایند",
};

export function CustomerAssignmentsTab({ customerId }: { customerId: number }) {
  const { data, isLoading } = useCustomerAssignments(customerId, {
    per_page: 50,
  });
  const rows = data?.data ?? [];

  return (
    <SectionCard title="تاریخچه تخصیص‌ها">
      {isLoading ? (
        <div className="flex h-32 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : rows.length === 0 ? (
        <p className="text-sm text-gray-500">تخصیصی ثبت نشده است.</p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-gray-900">
                  {row.admin?.full_name ?? `#${row.admin_id}`}
                </span>
                <Badge tone="blue">
                  {ROLE_LABELS[row.role] ?? row.role}
                </Badge>
                <span className="text-xs text-gray-500">
                  {enumLabel(ORGANIZATIONAL_UNITS, row.organization_unit)}
                </span>
                {row.stage && (
                  <Badge tone="gray">{enumLabel(LEAD_STAGES, row.stage)}</Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <span>تخصیص: {row.assigned_at ?? "—"}</span>
                {row.released_at ? (
                  <span>
                    آزادسازی: {row.released_at}
                    {row.released_reason
                      ? ` (${RELEASE_LABELS[row.released_reason] ?? "نامشخص"})`
                      : ""}
                  </span>
                ) : (
                  <Badge tone="green">فعال</Badge>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
