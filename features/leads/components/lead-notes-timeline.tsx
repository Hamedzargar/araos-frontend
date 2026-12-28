"use client";

import { useEffect, useState } from "react";
import { Loader2, Pencil, Send, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LEAD_STAGES, enumLabel } from "@/lib/enums";
import { useLeadNoteMutations, useLeadNotes } from "../hooks/use-leads";
import type { LeadNote } from "../types";

function formatDate(value?: string) {
  if (!value) return "";
  const date = new DateObject({
    date: value,
    calendar: persian,
    locale: persian_fa,
  });
  return date.isValid ? date.format("D MMMM YYYY، HH:mm") : value;
}

const SIDE_LABELS: Record<string, string> = {
  marketing: "مارکتینگ",
  sale: "فروش",
  crm: "CRM",
};

const SIDE_TONES: Record<string, "blue" | "green" | "gray"> = {
  marketing: "blue",
  sale: "green",
  crm: "gray",
};

function stageLabel(stage?: string | null) {
  if (!stage) return null;
  if (stage === "lead_create") return "ثبت لید";
  if (stage === "evaluation") return "ارزیابی";
  return enumLabel(LEAD_STAGES, stage);
}

/** Append-only lead notes timeline with a composer (used on lead detail + customer info). */
export function LeadNotesTimeline({
  leadId,
  readOnly = false,
}: {
  leadId: number;
  readOnly?: boolean;
}) {
  const { data, isLoading } = useLeadNotes(leadId);
  const { createNote, updateNote, deleteNote } = useLeadNoteMutations(leadId);

  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editBody, setEditBody] = useState("");
  // sady: نمایش اولیه ۷ یادداشت آخر و دکمه «بیشتر» برای موارد قدیمی‌تر
  const [showAllNotes, setShowAllNotes] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShowAllNotes(false);
  }, [leadId]);

  const notes = data ?? [];
  const visibleNotes = showAllNotes ? notes : notes.slice(0, 7);

  const submit = () => {
    const trimmed = body.trim();
    if (!trimmed) return;
    createNote.mutate(
      { body: trimmed },
      {
        onSuccess: () => {
          toast.success("یادداشت ثبت شد");
          setBody("");
        },
        onError: () => toast.error("خطا در ثبت یادداشت"),
      }
    );
  };

  const startEdit = (note: LeadNote) => {
    setEditingId(note.id);
    setEditBody(note.body);
  };

  const saveEdit = () => {
    if (editingId == null) return;
    const trimmed = editBody.trim();
    if (!trimmed) return;
    updateNote.mutate(
      { noteId: editingId, payload: { body: trimmed } },
      {
        onSuccess: () => {
          toast.success("یادداشت ویرایش شد");
          setEditingId(null);
        },
        onError: () => toast.error("خطا در ویرایش یادداشت"),
      }
    );
  };

  const handleDelete = (noteId: number) => {
    if (confirm("آیا از حذف این یادداشت اطمینان دارید؟")) {
      deleteNote.mutate(noteId, {
        onSuccess: () => toast.success("یادداشت حذف شد"),
        onError: () => toast.error("خطا در حذف یادداشت"),
      });
    }
  };

  return (
    <div className="space-y-4">
      {!readOnly && (
        <div className="space-y-2">
          <Textarea
            rows={3}
            placeholder="یادداشت جدید..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <div className="flex justify-end">
            <Button
              variant="primary"
              size="sm"
              onClick={submit}
              disabled={!body.trim() || createNote.isPending}
            >
              <Send className="h-4 w-4" />
              {createNote.isPending ? "در حال ثبت..." : "افزودن یادداشت"}
            </Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex h-24 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-main-500" />
        </div>
      ) : notes.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          یادداشتی ثبت نشده است.
        </p>
      ) : (
        <>
        <ul className="space-y-3">
          {visibleNotes.map((note) => (
            <li key={note.id} className="rounded-lg border border-gray-200 p-3">
              {editingId === note.id ? (
                <div className="space-y-2">
                  <Textarea
                    rows={3}
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingId(null)}
                    >
                      انصراف
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={saveEdit}
                      disabled={!editBody.trim() || updateNote.isPending}
                    >
                      ذخیره
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm text-gray-800">{note.body}</p>
                    {!readOnly && (
                      <div className="flex items-center gap-1">
                        <ActionIcon
                          icon={Pencil}
                          label="ویرایش"
                          tone="blue"
                          onClick={() => startEdit(note)}
                        />
                        <ActionIcon
                          icon={Trash2}
                          label="حذف"
                          tone="red"
                          onClick={() => handleDelete(note.id)}
                        />
                      </div>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    {note.side && (
                      <Badge tone={SIDE_TONES[note.side] ?? "gray"}>
                        {SIDE_LABELS[note.side] ?? note.side}
                        {stageLabel(note.stage)
                          ? ` · ${stageLabel(note.stage)}`
                          : ""}
                      </Badge>
                    )}
                    {(note.lead_id ?? leadId) != null && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2 py-1 text-gray-700">
                        شناسه لید: {note.lead_id ?? leadId}
                      </span>
                    )}
                    <span>{note.author?.full_name ?? "—"}</span>
                    <span>·</span>
                    <span>{formatDate(note.created_at)}</span>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
        {/* sady: دکمه «بیشتر» برای نمایش یادداشت‌های قدیمی‌تر */}
        {notes.length > 7 && (
          <div className="flex justify-center border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={() => setShowAllNotes((prev) => !prev)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
            >
              {showAllNotes ? "نمایش کمتر" : "بیشتر"}
            </button>
          </div>
        )}
        </>
      )}
    </div>
  );
}
