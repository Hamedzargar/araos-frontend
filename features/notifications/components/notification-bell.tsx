"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Bell, BellRing, CheckCheck, X } from "lucide-react";
import {
  useNotifications,
  useUnreadCount,
  useNotificationMutations,
} from "../hooks/use-notifications";
import { useNotificationActionUrl } from "../hooks/use-notification-action-url";
import {
  formatNotificationDate,
  notificationMessage,
  severityIcon,
  NotificationItem,
  NotificationSeverity,
} from "../types";

function severityClass(severity?: NotificationSeverity) {
  if (severity === "critical") return "text-red-400";
  if (severity === "warning") return "text-amber-400";
  return "text-blue-400";
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // Ensures each notification's "seen" POST is fired at most once per session,
  // even if the list refetches before the backend flips seen_at.
  const seenRequestedRef = useRef<Set<string>>(new Set());
  const { data, isLoading } = useNotifications(open, { unread: 1, per_page: 20 });
  const { data: unreadCount = 0 } = useUnreadCount();
  const { markSeen, markRead, markAllRead, deleteNotification } = useNotificationMutations();
  const resolveNotificationActionUrl = useNotificationActionUrl();

  const notifications = useMemo<NotificationItem[]>(() => data?.data ?? [], [data]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    const toMark = notifications.filter(
      (n) => !n.seen_at && !seenRequestedRef.current.has(n.id)
    );
    if (toMark.length === 0) return;
    toMark.forEach((n) => {
      seenRequestedRef.current.add(n.id);
      markSeen.mutate(n.id);
    });
  }, [open, notifications, markSeen]);

  const handleOpen = () => setOpen((v) => !v);

  const handleNavigate = (notification: NotificationItem) => {
    if (!notification.read_at) {
      markRead.mutate(notification.id);
    }
    setOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm("آیا از حذف این اعلان اطمینان دارید؟")) {
      deleteNotification.mutate(id);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={handleOpen}
        className="relative rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 focus:outline-none"
        aria-label="اعلان‌ها"
      >
        {unreadCount > 0 ? <BellRing size={20} /> : <Bell size={20} />}
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-acc-600 px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-80 rounded-lg border border-slate-800 bg-slate-900 p-1 shadow-xl ring-1 ring-black/5 focus:outline-none z-50">
          <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2.5">
            <p className="text-sm font-medium text-white">اعلان‌ها</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
              >
                <CheckCheck size={14} />
                خواندن همه
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <p className="px-3 py-6 text-center text-xs text-slate-400">در حال بارگذاری...</p>
            ) : notifications.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-slate-400">اعلانی وجود ندارد.</p>
            ) : (
              notifications.map((notification) => {
                const Icon = severityIcon(notification.data?.severity);
                const isUnread = !notification.read_at;
                const actionUrl = resolveNotificationActionUrl(notification);
                const itemClassName =
                  "flex w-full items-start gap-2 px-3 py-3 text-left transition-colors hover:bg-slate-800";
                const itemContent = (
                  <>
                    <div className="flex-1">
                      <p className={`text-sm ${isUnread ? "text-white" : "text-slate-300"}`}>
                        {notificationMessage(notification)}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {formatNotificationDate(notification.created_at, false)}
                      </p>
                    </div>
                    <Icon className={`h-5 w-5 shrink-0 ${severityClass(notification.data?.severity)}`} />
                  </>
                );
                return (
                  <div
                    key={notification.id}
                    className="group relative border-b border-slate-800/60 last:border-b-0"
                  >
                    {actionUrl ? (
                      <Link
                        href={actionUrl}
                        onClick={() => handleNavigate(notification)}
                        className={itemClassName}
                      >
                        {itemContent}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleNavigate(notification)}
                        className={itemClassName}
                      >
                        {itemContent}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(notification.id)}
                      aria-label="حذف اعلان"
                      className="absolute right-2 top-2 rounded p-0.5 text-slate-500 opacity-0 transition-opacity hover:text-red-400 group-hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <Link
            href="/dashboard/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-slate-800 px-3 py-2.5 text-center text-xs font-medium text-blue-400 transition-colors hover:bg-slate-800 hover:text-blue-300"
          >
            مشاهده همه اعلان‌ها
          </Link>
        </div>
      )}
    </div>
  );
}