"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, BellRing, CheckCheck } from "lucide-react";
import { useNotifications, useNotificationMutations } from "../hooks/use-notifications";
import { notificationMessage, NotificationItem } from "../types";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data, isLoading } = useNotifications(open);
  const { markAsRead, markAllRead } = useNotificationMutations();

  const notifications: NotificationItem[] = data?.data ?? [];
  const unreadCount =
    data?.unread_count ?? notifications.filter((n) => !n.read_at).length;

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleOpen = () => {
    setOpen((v) => !v);
  };

  const handleRead = (notification: NotificationItem) => {
    if (!notification.read_at) {
      markAsRead.mutate(notification.id);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={handleOpen}
        className="relative rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 focus:outline-none"
        aria-label="Notifications"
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
              notifications.map((notification) => (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() => handleRead(notification)}
                  className={`block w-full px-3 py-3 text-left transition-colors hover:bg-slate-800 ${
                    notification.read_at ? "opacity-60" : ""
                  }`}
                >
                  <p className="text-sm text-slate-100">{notificationMessage(notification)}</p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {notification.created_at_diff || notification.created_at || ""}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}