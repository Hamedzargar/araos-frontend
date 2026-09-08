// features/notifications/types/index.ts
export interface NotificationItem {
  id: number | string;
  type?: string;
  data?: {
    message?: string;
    title?: string;
    [key: string]: unknown;
  };
  read_at?: string | null;
  created_at?: string;
  created_at_diff?: string;
}

export interface NotificationsResponse {
  data?: NotificationItem[];
  unread_count?: number;
  meta?: {
    current_page?: number;
    last_page?: number;
    total?: number;
  };
  [key: string]: unknown;
}

export function notificationMessage(notification: NotificationItem): string {
  const d = notification.data ?? {};
  return (d.message as string) || (d.title as string) || "اعلان جدید";
}