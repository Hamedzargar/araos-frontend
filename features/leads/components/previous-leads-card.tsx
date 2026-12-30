"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/ui/info-row";
import { Modal } from "@/components/ui/modal";
import { SectionCard } from "@/components/ui/section-card";
import { LEAD_STAGES, enumLabel } from "@/lib/enums";
import { usePreviousLeads } from "../hooks/use-leads";
import type { Lead, PreviousLeadEntry } from "../types";
import { LeadInfoSection } from "./lead-info-section";

const ROLE_LABELS: Record<string, string> = {
  prospector: "کارشناس مارکتینگ",
  team_lead: "سرپرست تیم مارکتینگ",
  crm_specialist: "کارشناس CRM",
  negotiator: "کارشناس فروش",
};

const RELEASED_REASON_LABELS: Record<string, string> = {
  sla: "انقضای مهلت SLA",
  handoff: "تحویل به فروش",
  manual: "آزادسازی دستی",
  reassigned: "تغییر مسئول",
  no_show: "عدم حضور در جلسه",
  terminal: "پایان فرایند",
};

function PreviousLeadDetails({ entry }: { entry: PreviousLeadEntry }) {
  const lead = entry.lead;
  const items = lead.items ?? [];
  const assignments = lead.assignments ?? [];

  return (
    <div className="max-h-[75vh] space-y-4 overflow-y-auto pl-1">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="blue">
          {lead.stage_label ?? enumLabel(LEAD_STAGES, lead.stage)}
        </Badge>
        {lead.lead_code && (
          <Badge tone="gray">کد پیش‌فاکتور: {lead.lead_code}</Badge>
        )}
        {lead.death_pool_permanent && (
          <Badge tone="red">غیر قابل بازگشت</Badge>
        )}
        {lead.information_discrepancy && (
          <Badge
            tone={
              lead.information_discrepancy_status === "confirmed"
                ? "red"
                : "amber"
            }
          >
            {lead.information_discrepancy_status === "confirmed"
              ? "مغایرت تأیید شد"
              : "مغایرت"}
          </Badge>
        )}
      </div>

      <LeadInfoSection lead={lead} title="اطلاعات لید" showScore />

      <SectionCard title="اطلاعات Funnel 3 و فروش">
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoRow
            label="اندازه سفارش"
            value={lead.order_size_label ?? lead.order_size}
          />
          <InfoRow
            label="قصد خرید"
            value={lead.purchase_intent_label ?? lead.purchase_intent}
          />
          <InfoRow
            label="حجم خرید"
            value={lead.purchase_volume != null ? String(lead.purchase_volume) : null}
          />
          <InfoRow
            label="بودجه کل"
            value={lead.total_budget != null ? String(lead.total_budget) : null}
          />
          <InfoRow label="کد پیش‌فاکتور" value={lead.lead_code} />
          <InfoRow
            label="نوع ارتباط"
            value={lead.connection_type_label ?? lead.connection_type}
          />
          <InfoRow
            label="تاریخ پیشنهادی"
            value={lead.customer_site_suggested_date}
          />
          <InfoRow
            label="ساعت پیشنهادی"
            value={lead.customer_site_suggested_time}
          />
          <InfoRow label="آدرس حضوری" value={lead.customer_site_address} />
          <InfoRow
            label="دلیل عدم علاقه"
            value={lead.not_interested_reason_title}
          />
          <InfoRow
            label="توضیحات عدم علاقه"
            value={lead.not_interested_notes}
          />
          <InfoRow label="دلیل رد" value={lead.rejection_reason_title} />
          <InfoRow label="توضیحات رد" value={lead.rejection_notes} />
          <InfoRow
            label="توضیحات مغایرت"
            value={lead.information_discrepancy_notes}
          />
        </div>
      </SectionCard>

      <SectionCard title={`کالاها / محصولات (${items.length})`}>
        {items.length === 0 ? (
          <p className="text-sm text-gray-500">کالایی ثبت نشده است.</p>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-100 px-3 py-2 text-xs"
              >
                <span className="font-medium text-gray-800">
                  {item.type === "bundle"
                    ? item.bundle?.name
                    : item.type === "product"
                      ? item.product?.name
                      : item.custom_name ?? "—"}
                </span>
                <span className="text-gray-500">تعداد: {item.quantity}</span>
                <span className="text-gray-500">وضعیت: {item.status}</span>
                {item.sale_unit_price != null && (
                  <span className="text-gray-500">
                    قیمت فروش واحد: {item.sale_unit_price}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title={`جلسات فروش (${entry.meetings.length})`}>
        {entry.meetings.length === 0 ? (
          <p className="text-sm text-gray-500">جلسه‌ای ثبت نشده است.</p>
        ) : (
          <div className="space-y-2">
            {entry.meetings.map((meeting) => (
              <div
                key={meeting.id}
                className="rounded-lg border border-gray-100 px-3 py-2 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="blue">
                    {meeting.route_label ?? meeting.route ?? "—"}
                  </Badge>
                  <span className="text-gray-600">
                    {meeting.date ?? "—"} {meeting.time ?? ""}
                  </span>
                  <span className="text-gray-600">
                    وضعیت: {meeting.status_label ?? meeting.status ?? "—"}
                  </span>
                  {meeting.expert && (
                    <span className="text-gray-600">
                      کارشناس: {meeting.expert}
                    </span>
                  )}
                </div>
                {meeting.no_show_reason && (
                  <p className="mt-1 text-gray-600">
                    دلیل عدم حضور: {meeting.no_show_reason}
                  </p>
                )}
                {meeting.result && (
                  <p className="mt-1 text-gray-600">نتیجه: {meeting.result}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title={`تاریخچه تخصیص (${assignments.length})`}>
        {assignments.length === 0 ? (
          <p className="text-sm text-gray-500">تاریخچه‌ای ثبت نشده است.</p>
        ) : (
          <div className="space-y-2">
            {assignments.map((assignment) => (
              <div
                key={assignment.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-100 px-3 py-2 text-xs"
              >
                <span className="font-medium text-gray-800">
                  {assignment.admin?.full_name ?? `#${assignment.admin_id}`}
                </span>
                <Badge tone="blue">
                  {ROLE_LABELS[assignment.role] ?? assignment.role}
                </Badge>
                <span className="text-gray-500">
                  {assignment.assigned_at ?? "—"}
                </span>
                <span className="text-gray-500">
                  {assignment.released_at
                    ? `آزاد شده${assignment.released_reason ? ` (${RELEASED_REASON_LABELS[assignment.released_reason] ?? assignment.released_reason})` : ""}`
                    : "فعال"}
                </span>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title={`یادداشت‌ها (${entry.notes.length})`}>
        {entry.notes.length === 0 ? (
          <p className="text-sm text-gray-500">یادداشتی ثبت نشده است.</p>
        ) : (
          <div className="space-y-2">
            {entry.notes.map((note) => (
              <div
                key={note.id}
                className="rounded-lg border border-gray-100 px-3 py-2 text-xs"
              >
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[10px] text-gray-500">
                  <span className="font-medium text-gray-600">
                    {note.author?.full_name ?? "—"}
                  </span>
                  <span>{note.created_at ?? ""}</span>
                </div>
                <p className="whitespace-pre-wrap leading-relaxed text-gray-800">
                  {note.body}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  {note.side && (
                    <Badge tone={note.side === "sale" ? "green" : "blue"}>
                      {note.side === "sale"
                        ? "فروش"
                        : note.side === "crm"
                          ? "CRM"
                          : "مارکتینگ"}
                    </Badge>
                  )}
                  {(note.stage || note.context) && (
                    <Badge tone="gray">
                      {enumLabel(
                        LEAD_STAGES,
                        note.stage ?? note.context ?? undefined
                      )}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

/**
 * sady: کارت «لید های گذشته» — لیست زنجیره لیدهای قبلی با شماره لید و
 * دکمه «باز کردن جزییات» که تمام اطلاعات لید گذشته را در مودال نشان می‌دهد.
 */
export function PreviousLeadsCard({ lead }: { lead: Lead }) {
  const [selected, setSelected] = useState<PreviousLeadEntry | null>(null);
  const { data: entries = [], isLoading } = usePreviousLeads(
    lead.id,
    !!lead.previous_lead_id
  );

  if (!lead.previous_lead_id) return null;

  return (
    <>
      <SectionCard title="لید های گذشته">
        {isLoading ? (
          <div className="flex h-20 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : entries.length === 0 ? (
          <p className="text-sm text-gray-500">لید گذشته‌ای یافت نشد.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {entries.map((entry) => (
              <div
                key={entry.lead.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-900">
                    لید شماره #{entry.lead.id}
                  </p>
                  <p className="text-xs text-gray-500">
                    {entry.lead.full_name ?? "—"}
                    {entry.lead.organization_name
                      ? ` — ${entry.lead.organization_name}`
                      : ""}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelected(entry)}
                >
                  باز کردن جزییات
                </Button>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title="لید های گذشته"
        description={
          selected ? `لید شماره #${selected.lead.id}` : undefined
        }
        size="xl"
      >
        {selected && <PreviousLeadDetails entry={selected} />}
      </Modal>
    </>
  );
}
