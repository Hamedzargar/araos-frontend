"use client";

import { Loader2, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LEAD_STAGES, enumLabel } from "@/lib/enums";
import { cn } from "@/lib/utils";
import { useLeadNotesFeed } from "../hooks/use-leads";
import type { LeadFeedNote } from "../types";
import { LeadNoteBody } from "./lead-note-body";

const SIDE_LABELS: Record<string, string> = {
  marketing: "مارکتینگ",
  sale: "فروش",
};

const SIDE_TONES: Record<string, "blue" | "green" | "gray"> = {
  marketing: "blue",
  sale: "green",
};

function stageLabel(stage?: string | null) {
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

/** Read-only messenger-style notes history column (lead + meeting notes, no CRM). */
export function LeadNotesFeed({ leadId }: { leadId: number }) {
  const { data, isLoading } = useLeadNotesFeed(leadId);
  const notes = (data ?? []).filter((note) => note.side !== "crm");

  return (
    <aside className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-gray-50/70">
      <div className="flex items-center justify-between gap-2 border-b border-gray-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-main-50 text-main-600">
            <MessageSquare className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold text-gray-900">تاریخچه یادداشت‌ها</p>
            <p className="text-[10px] text-gray-500">لید و جلسات مرتبط</p>
          </div>
        </div>
        <Badge tone="gray">{notes.length}</Badge>
      </div>

      <div className="max-h-[70vh] flex-1 space-y-3 overflow-y-auto p-3">
        {isLoading ? (
          <div className="flex h-28 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-main-500" />
          </div>
        ) : notes.length === 0 ? (
          <p className="rounded-xl bg-white px-3 py-6 text-center text-xs text-gray-400">
            یادداشتی ثبت نشده است.
          </p>
        ) : (
          notes.map((note) => {
            const stage = stageLabel(note.stage);
            const meeting = meetingInfo(note);
            const isMeeting = note.source === "meeting";
            return (
              <div key={note.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2 px-1 text-[10px] text-gray-500">
                  <span className="font-medium text-gray-600">
                    {note.author?.full_name ?? "—"}
                  </span>
                  <span>{note.created_at ?? ""}</span>
                </div>
                <div
                  className={cn(
                    "rounded-2xl rounded-tr-sm border px-3 py-2 text-xs leading-relaxed text-gray-800 shadow-sm",
                    isMeeting
                      ? "border-amber-100 bg-amber-50/70"
                      : "border-gray-200 bg-white"
                  )}
                >
                  <LeadNoteBody body={note.body} />
                  <div className="mt-2 flex flex-wrap items-center gap-1">
                    <Badge tone={isMeeting ? "amber" : "blue"}>
                      {isMeeting ? "جلسه" : "لید"}
                    </Badge>
                    {note.side && (
                      <Badge tone={SIDE_TONES[note.side] ?? "gray"}>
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
          })
        )}
      </div>
    </aside>
  );
}
