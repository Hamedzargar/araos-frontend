// features/production-monitoring/services/production-monitoring.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { monitoringQuerySchema } from "../schemas/production-monitoring.schema";
import type { MonitoringQueryParams, ProductionMonitoring } from "../types";

const BASE = `${ADMIN_API_PREFIX}/production/monitoring`;

export const productionMonitoringService = {
  /** GET /admin/production/monitoring — live shift dashboard (§14c). */
  async get(params?: MonitoringQueryParams): Promise<ProductionMonitoring> {
    const query = monitoringQuerySchema.parse(params ?? {});
    const { data } = await adminApiClient.get<
      ProductionMonitoring | { data: ProductionMonitoring }
    >(BASE, { params: query });
    if ("data" in data && data.data) {
      return data.data;
    }
    return data as ProductionMonitoring;
  },
};
