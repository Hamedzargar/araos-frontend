// features/notifications/services/notification.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import {
  NotificationItem,
  NotificationQueryParams,
  NotificationSetting,
  NotificationSettingsResponse,
  NotificationsResponse,
  ReadAllResponse,
  UnreadCountResponse,
  UpdateNotificationSettingPayload,
} from "../types";

const NOTIFICATION_SETTINGS = `${ADMIN_API_PREFIX}/notification-settings`;

function unwrapSetting(payload: unknown): NotificationSetting {
  const record = payload as { data?: NotificationSetting };
  return (record.data ?? payload) as NotificationSetting;
}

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

  /** GET /admin/notification-settings — catalog + role picker. */
  async getSettings(): Promise<NotificationSettingsResponse> {
    const { data } = await adminApiClient.get<NotificationSettingsResponse>(
      NOTIFICATION_SETTINGS
    );
    return data;
  },

  /** PUT /admin/notification-settings/{key} — partial update. */
  async updateSetting(
    key: string,
    payload: UpdateNotificationSettingPayload
  ): Promise<NotificationSetting> {
    const { data } = await adminApiClient.put(
      `${NOTIFICATION_SETTINGS}/${key}`,
      payload
    );
    return unwrapSetting(data);
  },
};