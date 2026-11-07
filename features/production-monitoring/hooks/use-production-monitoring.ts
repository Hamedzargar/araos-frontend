// features/production-monitoring/hooks/use-production-monitoring.ts
"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { productionMonitoringService } from "../services/production-monitoring.service";
import type { MonitoringQueryParams } from "../types";

export const PRODUCTION_MONITORING_QUERY_KEYS =
  createResourceKeys<MonitoringQueryParams>("production-monitoring");

/** Live shift monitoring; refreshes every 15s so the floor stays in sync. */
export function useProductionMonitoring(params?: MonitoringQueryParams) {
  return useQuery({
    queryKey: PRODUCTION_MONITORING_QUERY_KEYS.list(params),
    queryFn: () => productionMonitoringService.get(params),
    placeholderData: keepPreviousData,
    refetchInterval: 15_000,
  });
}
