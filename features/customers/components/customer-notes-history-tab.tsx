"use client";

import { useState } from "react";
import { ChevronLeft, Loader2, Pencil, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LEAD_STAGES, enumLabel } from "@/lib/enums";
import {
  canManageCustomers,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useCustomerNoteMutations,
  useCustomerNotes,
} from "../hooks/use-customers";
import type { CustomerNote } from "../types";
import { CustomerNoteEditModal } from "./modals/customer-note-edit-modal";
import { CustomerProfileTablePagination } from "./customer-profile-table-pagination";

const PER_PAGE = 15;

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

export function CustomerNotesHistoryTab({
  customerId,
}: {
  customerId: number;
}) {
  const [page, setPage] = useState(1);
  const [body, setBody] = useState("");
  const [editingNote, setEditingNote] = useState<CustomerNote | null>(null);
  const { data: permissions } = usePermissions();
  const canManage = canManageCustomers(permissions);

  const { data, isLoading } = useCustomerNotes(customerId, {
    page,
    per_page: PER_PAGE,
  });
  const { createNote, updateNote, deleteNote } =
    useCustomerNoteMutations(customerId);

  const notes = data?.data ?? [];
  const lastPage = data?.meta?.last_page ?? 1;
  const total = data?.meta?.total ?? 0;

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;

    createNote.mutate(
      { body: trimmed },
      {
        onSuccess: () => {
          toast.success("یادداشت ثبت شد");
          setBody("");
          setPage(1);
        },
        onError: () => toast.error("خطا در ثبت یادداشت"),
      }
    );
  };

  const handleDelete = (note: CustomerNote) => {
    if (!confirm("آیا از حذف این یادداشت اطمینان دارید؟")) return;
    deleteNote.mutate(note.id, {
      onSuccess: () => toast.success("یادداشت حذف شد"),
      onError: () => toast.error("خطا در حذف یادداشت"),
    });
  };

  const saveEdit = (nextBody: string) => {
    if (!editingNote) return;
    updateNote.mutate(
      { noteId: editingNote.id, payload: { body: nextBody } },
      {
        onSuccess: () => {
          toast.success("یادداشت ویرایش شد");
          setEditingNote(null);
        },
        onError: () => toast.error("خطا در ویرایش یادداشت"),
      }
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-bold text-gray-900">تاریخچه یادداشت‌ها</h2>
        <p className="text-xs text-gray-500">
          هر یادداشت جدید را اینجا ثبت کنید. نتیجه یادداشت‌های تماس نیز در این
          بخش نمایش داده می‌شوند.
        </p>

        {canManage && (
          <form onSubmit={submit} className="mt-2 flex items-center gap-3">
            <div className="flex-1">
              <Input
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="یادداشت جدید"
                className="py-3 focus:border-gray-300 focus:ring-0"
              />
            </div>
            <Button
              type="submit"
              variant="default"
              size="sm"
              className="h-10 w-10 shrink-0 p-0"
              disabled={!body.trim() || createNote.isPending}
              aria-label="ثبت یادداشت"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </form>
        )}
      </div>

      <h2 className="text-sm font-bold text-gray-900">تاریخچه یادداشت‌ها</h2>

      {isLoading ? (
        <div className="flex h-24 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-main-500" />
        </div>
      ) : notes.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          یادداشتی ثبت نشده است.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {notes.map((note) => (
            <div
              key={note.key}
              className="flex flex-col gap-2 rounded-xl border border-gray-200 p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-900">
                    {note.author ?? "—"}
                  </span>
                  {note.side && (
                    <Badge tone={SIDE_TONES[note.side] ?? "gray"}>
                      {SIDE_LABELS[note.side] ?? note.side}
                      {stageLabel(note.stage)
                        ? ` · ${stageLabel(note.stage)}`
                        : ""}
                    </Badge>
                  )}
                  {note.lead_id != null && (
                    <span className="font-mono text-[10px] text-gray-500">
                      شناسه لید: {note.lead_id}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-gray-500">
                    {note.created_at}
                  </span>
                  {canManage && note.editable && (
                    <div className="flex items-center gap-1">
                      <ActionIcon
                        icon={Pencil}
                        label="ویرایش"
                        tone="blue"
                        onClick={() => setEditingNote(note)}
                      />
                      <ActionIcon
                        icon={Trash2}
                        label="حذف"
                        tone="red"
                        onClick={() => handleDelete(note)}
                      />
                    </div>
                  )}
                </div>
              </div>
              <p className="text-right text-xs text-gray-600">{note.body}</p>
            </div>
          ))}
        </div>
      )}

      {lastPage > 1 && (
        <CustomerProfileTablePagination
          page={page}
          lastPage={lastPage}
          shown={notes.length}
          total={total}
          onPageChange={setPage}
        />
      )}

      {editingNote && (
        <CustomerNoteEditModal
          onClose={() => setEditingNote(null)}
          note={editingNote}
          onSave={saveEdit}
          isPending={updateNote.isPending}
        />
      )}
    </div>
  );
}
