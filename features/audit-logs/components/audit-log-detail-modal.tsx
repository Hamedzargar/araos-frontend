"use client";

import { Modal } from "@/components/ui/modal";
import { useAuditLog } from "../hooks/use-audit-logs";
import { AuditLog } from "../types";

interface AuditLogDetailModalProps {
  open: boolean;
  onClose: () => void;
  log: AuditLog | null;
}

function shortClass(full?: string | null): string {
  if (!full) return "—";
  const parts = full.split("\\");
  return parts[parts.length - 1] || full;
}

function prettyJson(value: unknown): string {
  if (value == null) return "—";
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-gray-500">{label}</label>
      <p className="font-medium text-gray-900">{value}</p>
    </div>
  );
}

export function AuditLogDetailModal({ open, onClose, log }: AuditLogDetailModalProps) {
  const { data: detail, isLoading } = useAuditLog(log?.id ?? 0, open);
  const current = detail ?? log;

  return (
    <Modal open={open} onClose={onClose} title="جزئیات رویداد" size="lg">
      {isLoading && !current ? (
        <p className="py-8 text-center text-sm text-gray-400">در حال بارگذاری...</p>
      ) : current ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-5 sm:grid-cols-2">
            <InfoRow label="شناسه" value={current.id} />
            <InfoRow
              label="رویداد"
              value={
                <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                  {current.action}
                </span>
              }
            />
            <InfoRow
              label="بازیگر"
              value={
                current.actor_id != null
                  ? `${shortClass(current.actor_type)} #${current.actor_id}`
                  : "—"
              }
            />
            <InfoRow
              label="موضوع"
              value={
                current.subject_id != null
                  ? `${shortClass(current.subject_type)} #${current.subject_id}`
                  : "—"
              }
            />
            <InfoRow
              label="تاریخ"
              value={
                current.created_at
                  ? new Date(current.created_at).toLocaleString("fa-IR")
                  : "—"
              }
            />
          </div>

          {current.metadata && (
            <div className="space-y-3 rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-900">ابرداده</h3>
              <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                <InfoRow label="IP" value={current.metadata.ip || "—"} />
                <InfoRow label="شناسه درخواست" value={current.metadata.request_id || "—"} />
                <InfoRow
                  label="مرورگر"
                  value={
                    current.metadata.user_agent ? (
                      <span className="block max-w-xs truncate" title={current.metadata.user_agent}>
                        {current.metadata.user_agent}
                      </span>
                    ) : (
                      "—"
                    )
                  }
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-900">قبل از تغییر</h3>
              <pre className="max-h-64 overflow-auto rounded-md bg-gray-50 p-3 text-xs leading-relaxed text-gray-700">
                {prettyJson(current.before)}
              </pre>
            </div>
            <div className="space-y-2 rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-900">بعد از تغییر</h3>
              <pre className="max-h-64 overflow-auto rounded-md bg-green-50 p-3 text-xs leading-relaxed text-gray-700">
                {prettyJson(current.after)}
              </pre>
            </div>
          </div>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-gray-400">رویدادی یافت نشد.</p>
      )}
    </Modal>
  );
}