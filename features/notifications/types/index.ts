// features/notifications/types/index.ts
export type NotificationSeverity = "info" | "warning" | "critical";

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
  created_at?: string;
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