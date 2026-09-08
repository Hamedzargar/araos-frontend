// features/notifications/services/notification.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { NotificationsResponse } from "../types";

export const notificationService = {
  async getList(): Promise<NotificationsResponse> {
    const { data } = await adminApiClient.get<NotificationsResponse>(
      `${ADMIN_API_PREFIX}/notifications`
    );
    return data;
  },

  async markAsRead(id: number | string): Promise<void> {
    await adminApiClient.post(`${ADMIN_API_PREFIX}/notifications/${id}/read`);
  },

  async markAllRead(): Promise<void> {
    await adminApiClient.post(`${ADMIN_API_PREFIX}/notifications/read-all`);
  },
};