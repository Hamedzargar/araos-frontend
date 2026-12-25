// features/notifications/types/index.ts
import { AlertOctagon, AlertTriangle, Info, type LucideIcon } from "lucide-react";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

export type NotificationSeverity = "info" | "warning" | "critical";

/** Shared severity presentation, used by both the bell dropdown and the list. */
export const SEVERITY_ICONS: Record<NotificationSeverity, LucideIcon> = {
  info: Info,
  warning: AlertTriangle,
  critical: AlertOctagon,
};

export const SEVERITY_LABELS: Record<NotificationSeverity, string> = {
  info: "اطلاع",
  warning: "هشدار",
  critical: "بحرانی",
};

export function severityIcon(severity?: NotificationSeverity): LucideIcon {
  return SEVERITY_ICONS[severity ?? "info"];
}

export interface NotificationData {
  title?: string;
  body?: string;
  action_url?: string;
  severity?: NotificationSeverity;
  context?: Record<string, unknown>;
}

export interface NotificationItem {
  id: string;
  type?: string;
  data: NotificationData;
  seen_at?: string | null;
  read_at?: string | null;
  created_at?: string | null;
}

export interface NotificationsMeta {
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
  from?: number | null;
  to?: number | null;
}

export interface NotificationsResponse {
  data: NotificationItem[];
  meta?: NotificationsMeta;
  unread_count?: number;
}

export interface UnreadCountResponse {
  data: { count: number };
}

export interface ReadAllResponse {
  data: { updated: number };
}

export interface NotificationQueryParams {
  unread?: 0 | 1;
  seen?: 0 | 1;
  per_page?: number;
  page?: number;
}

export function notificationMessage(notification: NotificationItem): string {
  const d = notification.data ?? {};
  return d.title || d.body || "اعلان جدید";
}

/** Formats an absolute Jalali datetime (`Y/m/d H:i`) for display. */
export function formatNotificationDate(
  value?: string | null,
  withYear = true
): string {
  if (!value) return "";
  const date = new DateObject({
    date: value,
    calendar: persian,
    locale: persian_fa,
  });
  if (!date.isValid) return value;
  return date.format(withYear ? "D MMMM YYYY، HH:mm" : "D MMMM، HH:mm");
}

/** Maps backend notification action URLs to dashboard routes. */
export function notificationActionUrl(
  notification: NotificationItem
): string | null {
  const url = notification.data?.action_url;
  if (!url) return null;
  if (url.startsWith("/leads/")) {
    return `/dashboard/marketing/leads/${url.slice("/leads/".length)}`;
  }
  if (url === "/sales-meetings") {
    return "/dashboard/sales/meetings";
  }
  if (url.startsWith("/supply-orders/")) {
    return `/dashboard/supply-orders/${url.slice("/supply-orders/".length)}`;
  }
  return url;
}
