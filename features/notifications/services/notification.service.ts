// features/notifications/services/notification.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import {
  NotificationItem,
  NotificationQueryParams,
  NotificationsResponse,
  ReadAllResponse,
  UnreadCountResponse,
} from "../types";

export const notificationService = {
  async getList(params?: NotificationQueryParams): Promise<NotificationsResponse> {
    const { data } = await adminApiClient.get<NotificationsResponse>(
      `${ADMIN_API_PREFIX}/notifications`,
      { params }
    );
    return data;
  },

  async getUnreadCount(): Promise<number> {
    const { data } = await adminApiClient.get<UnreadCountResponse>(
      `${ADMIN_API_PREFIX}/notifications/unread-count`
    );
    return data.data?.count ?? 0;
  },

  async markSeen(id: string): Promise<NotificationItem | null> {
    const { data } = await adminApiClient.post<{ data: NotificationItem | null }>(
      `${ADMIN_API_PREFIX}/notifications/${id}/seen`
    );
    return data.data;
  },

  async markRead(id: string): Promise<NotificationItem | null> {
    const { data } = await adminApiClient.post<{ data: NotificationItem | null }>(
      `${ADMIN_API_PREFIX}/notifications/${id}/read`
    );
    return data.data;
  },

  async markAllRead(): Promise<number> {
    const { data } = await adminApiClient.post<ReadAllResponse>(
      `${ADMIN_API_PREFIX}/notifications/read-all`
    );
    return data.data?.updated ?? 0;
  },

  async remove(id: string): Promise<void> {
    await adminApiClient.delete(`${ADMIN_API_PREFIX}/notifications/${id}`);
  },
};