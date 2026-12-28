// features/dashboard/services/dashboard.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  DashboardLayoutItem,
  DashboardLayoutSaveItem,
  DashboardWidgetCatalog,
  DashboardWidgetCatalogItem,
  PreInvoiceTrendParams,
  RoleDashboardLayout,
  TrendParams,
  TrendResponse,
  ViewerDashboardLayout,
  WidgetSpan,
} from "../types";

const DASHBOARD = `${ADMIN_API_PREFIX}/dashboard`;
const WIDGETS = `${ADMIN_API_PREFIX}/widgets/dashboard`;
const ROLES = `${ADMIN_API_PREFIX}/roles`;

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const dashboardService = {
  /** GET /admin/widgets/dashboard — widget catalog + span map. */
  async getCatalog(): Promise<DashboardWidgetCatalog> {
    const { data } = await adminApiClient.get<{
      data?: { widgets?: DashboardWidgetCatalogItem[] };
      meta?: { spans?: Record<WidgetSpan, number> };
    }>(WIDGETS);
    return {
      widgets: data.data?.widgets ?? [],
      spans:
        data.meta?.spans ?? { sm: 3, md: 4, lg: 6, xl: 12 },
    };
  },

  /** GET /admin/dashboard — resolved layout + configured flag for the acting admin. */
  async getViewerLayout(): Promise<ViewerDashboardLayout> {
    const { data } = await adminApiClient.get<{
      data?: { configured?: boolean; widgets?: DashboardLayoutItem[] };
    }>(DASHBOARD);
    return {
      configured: data.data?.configured ?? false,
      widgets: data.data?.widgets ?? [],
    };
  },

  /** GET /admin/roles/{role}/dashboard — saved role layout (configurator). */
  async getRoleLayout(roleId: number): Promise<RoleDashboardLayout> {
    const { data } = await adminApiClient.get<unknown>(
      `${ROLES}/${roleId}/dashboard`
    );
    return unwrap<RoleDashboardLayout>(data);
  },

  /** PUT /admin/roles/{role}/dashboard — save ordered role widgets. */
  async saveRoleLayout(
    roleId: number,
    widgets: DashboardLayoutSaveItem[]
  ): Promise<RoleDashboardLayout> {
    const { data } = await adminApiClient.put<unknown>(
      `${ROLES}/${roleId}/dashboard`,
      { widgets }
    );
    return unwrap<RoleDashboardLayout>(data);
  },

  /** DELETE /admin/roles/{role}/dashboard — reset to unconfigured (200 + payload). */
  async resetRoleLayout(roleId: number): Promise<RoleDashboardLayout> {
    const { data } = await adminApiClient.delete<unknown>(
      `${ROLES}/${roleId}/dashboard`
    );
    return unwrap<RoleDashboardLayout>(data);
  },

  /** GET /admin/leads/trend */
  async getLeadsTrend(params?: TrendParams): Promise<TrendResponse> {
    const { data } = await adminApiClient.get<unknown>(
      `${ADMIN_API_PREFIX}/leads/trend`,
      { params }
    );
    return unwrap<TrendResponse>(data);
  },

  /** GET /admin/production-batches/trend */
  async getProductionBatchesTrend(params?: TrendParams): Promise<TrendResponse> {
    const { data } = await adminApiClient.get<unknown>(
      `${ADMIN_API_PREFIX}/production-batches/trend`,
      { params }
    );
    return unwrap<TrendResponse>(data);
  },

  /** GET /admin/pre-invoices/trend?type=pre_invoice|invoice */
  async getPreInvoicesTrend(
    params: PreInvoiceTrendParams
  ): Promise<TrendResponse> {
    const { data } = await adminApiClient.get<unknown>(
      `${ADMIN_API_PREFIX}/pre-invoices/trend`,
      { params }
    );
    return unwrap<TrendResponse>(data);
  },
};