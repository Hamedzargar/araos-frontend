"use client";

import { Loader2, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { SectionCard } from "@/components/ui/section-card";
import { LeadInfoSection } from "@/features/leads/components/lead-info-section";
import { LeadSlaCountdown } from "@/features/leads/components/lead-sla-countdown";
import { LeadStageBadge } from "@/features/leads/components/lead-status-badge";
import { isDiscrepancyConfirmed } from "@/features/leads/lib/discrepancy";
import type { LeadFeedNote } from "@/features/leads/types";
import { LEAD_STAGES, enumLabel } from "@/lib/enums";
import { cn } from "@/lib/utils";
import { useDeliveryLeadHistory } from "../hooks/use-deliveries";

const ASSIGNMENT_ROLE_LABELS: Record<string, string> = {
  prospector: "مارکتینگ",
  negotiator: "فروش",
};

const RELEASED_REASON_LABELS: Record<string, string> = {
  sla: "انقضای مهلت SLA",
  handoff: "تحویل به فروش",
  manual: "آزادسازی دستی",
  reassigned: "تغییر مسئول (تخصیص مجدد)",
  no_show: "عدم حضور در جلسه",
  terminal: "پایان فرایند",
};

const SIDE_LABELS: Record<string, string> = {
  marketing: "مارکتینگ",
  sale: "فروش",
};

function noteStageLabel(stage?: string | null) {
  if (!stage) return null;
  if (stage === "lead_create") return "ثبت لید";
  if (stage === "evaluation") return "ارزیابی";
  return enumLabel(LEAD_STAGES, stage);
}

function meetingInfo(note: LeadFeedNote) {
  if (note.source !== "meeting" || !note.meeting) return null;
  const { route_label, date, time } = note.meeting;
  return [route_label, date, time].filter(Boolean).join(" · ") || "جلسه";
}

/** sady: مودال تاریخچه کامل لید از ابتدا تا انتها در صفحه ارزیابی سفارش */
export function OrderLeadHistoryModal({
  invoiceId,
  open,
  onClose,
}: {
  invoiceId: number;
  open: boolean;
  onClose: () => void;
}) {
  const { data, isLoading } = useDeliveryLeadHistory(invoiceId, open);
  const lead = data?.lead;
  const notes = data?.notes ?? [];
  const assignments = lead?.assignments ?? [];

  return (
    <Modal open={open} onClose={onClose} title="تاریخچه لید" size="xl">
      {isLoading || !lead ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : (
        // sady: اسکرول محتوای مودال در سایز xl
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          <div className="flex flex-wrap items-center gap-2">
            <LeadStageBadge stage={lead.stage} />
            <LeadSlaCountdown
              deadline={lead.sla_deadline}
              releasedReason={lead.sla_released_reason}
              slaMinutes={lead.sla_minutes}
            />
          </div>

          {/* sady: کد سفارش (شناسه فاکتور) بالای اطلاعات لید */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
            <span className="text-sm text-gray-500">کد سفارش</span>
            <span className="text-sm font-bold text-gray-900" dir="ltr">
              {invoiceId}
            </span>
          </div>

          <LeadInfoSection lead={lead} />

          {lead.information_discrepancy && !isDiscrepancyConfirmed(lead) && (
            <SectionCard title="مغایرت اطلاعات">
              <p className="text-sm text-gray-700">
                {lead.information_discrepancy_notes || "مغایرت اطلاعات ثبت شده است."}
              </p>
            </SectionCard>
          )}

          <SectionCard title="تاریخچه تخصیص‌ها">
            {assignments.length === 0 ? (
              <p className="text-sm text-gray-500">تاریخچه‌ای ثبت نشده است.</p>
            ) : (
              <div className="space-y-2">
                {assignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="grid grid-cols-1 gap-2 rounded-lg border border-gray-100 bg-gray-50 p-3 text-xs sm:grid-cols-2 lg:grid-cols-4"
                  >
                    <div>
                      <p className="text-gray-500">مسئول</p>
                      <p className="font-medium text-gray-800">
                        {assignment.admin?.full_name ?? `#${assignment.admin_id}`}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">نقش / مرحله</p>
                      <p className="flex flex-wrap items-center gap-1 font-medium text-gray-800">
                        <Badge tone="blue">
                          {ASSIGNMENT_ROLE_LABELS[assignment.role] ?? assignment.role}
                        </Badge>
                        {assignment.stage && (
                          <span dir="ltr">
                            {enumLabel(LEAD_STAGES, assignment.stage)}
                          </span>
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">زمان تخصیص</p>
                      <p className="text-gray-700">{assignment.assigned_at ?? "—"}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">آزادسازی / دلیل</p>
                      <p className="text-gray-700">
                        {assignment.released_at
                          ? `${assignment.released_at}${
                              assignment.released_reason
                                ? ` · ${RELEASED_REASON_LABELS[assignment.released_reason] ?? assignment.released_reason}`
                                : ""
                            }`
                          : "فعال"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard title="تاریخچه یادداشت‌ها و جلسات">
            {notes.length === 0 ? (
              <p className="text-sm text-gray-500">یادداشتی ثبت نشده است.</p>
            ) : (
              <div className="max-h-[45vh] space-y-3 overflow-y-auto pl-1">
                {notes.map((note) => {
                  const stage = noteStageLabel(note.stage);
                  const meeting = meetingInfo(note);
                  const isMeeting = note.source === "meeting";
                  return (
                    <div key={note.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 px-1 text-[10px] text-gray-500">
                        <span className="inline-flex items-center gap-1 font-medium text-gray-600">
                          <MessageSquare className="h-3 w-3" />
                          {note.author?.full_name ?? "—"}
                        </span>
                        <span>{note.created_at ?? ""}</span>
                      </div>
                      <div
                        className={cn(
                          "rounded-xl border px-3 py-2 text-xs leading-relaxed text-gray-800",
                          isMeeting
                            ? "border-amber-100 bg-amber-50/70"
                            : "border-gray-200 bg-white"
                        )}
                      >
                        <p className="whitespace-pre-wrap">{note.body}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-1">
                          <Badge tone={isMeeting ? "amber" : "blue"}>
                            {isMeeting ? "جلسه" : "لید"}
                          </Badge>
                          {note.side && (
                            <Badge tone={note.side === "sale" ? "green" : "blue"}>
                              {SIDE_LABELS[note.side] ?? note.side}
                            </Badge>
                          )}
                          {stage && (
                            <Badge tone="gray">
                              <span dir="ltr">{stage}</span>
                            </Badge>
                          )}
                          {meeting && (
                            <Badge tone="gray">
                              <span dir="ltr">{meeting}</span>
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>
      )}
    </Modal>
  );
}
