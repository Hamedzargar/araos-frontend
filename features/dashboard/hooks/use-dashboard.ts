"use client";

// features/dashboard/hooks/use-dashboard.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { dashboardService } from "../services/dashboard.service";
import type {
  DashboardLayoutSaveItem,
  PreInvoiceTrendParams,
  TrendParams,
  TrendSource,
} from "../types";

export const DASHBOARD_QUERY_KEYS = {
  all: ["dashboard"] as const,
  catalog: ["dashboard", "catalog"] as const,
  viewer: ["dashboard", "viewer"] as const,
  role: (roleId: number) => ["dashboard", "role", roleId] as const,
  trends: ["dashboard", "trend"] as const,
  trend: (source: TrendSource, params?: TrendParams | PreInvoiceTrendParams) =>
    ["dashboard", "trend", source, params ?? {}] as const,
};

/** Widget catalog (labels, permissions, spans). */
export function useDashboardCatalog() {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.catalog,
    queryFn: () => dashboardService.getCatalog(),
    staleTime: 1000 * 60 * 10,
  });
}

/** Resolved dashboard layout for the acting admin. */
export function useViewerDashboard() {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.viewer,
    queryFn: () => dashboardService.getViewerLayout(),
  });
}

export function useRoleDashboard(roleId: number | null) {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.role(roleId ?? 0),
    queryFn: () => dashboardService.getRoleLayout(roleId as number),
    enabled: !!roleId,
  });
}

export function useSaveRoleDashboard(roleId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (widgets: DashboardLayoutSaveItem[]) =>
      dashboardService.saveRoleLayout(roleId, widgets),
    onSuccess: (data) => {
      queryClient.setQueryData(DASHBOARD_QUERY_KEYS.role(roleId), data);
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.viewer,
      });
    },
  });
}

export function useResetRoleDashboard(roleId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => dashboardService.resetRoleLayout(roleId),
    onSuccess: (data) => {
      queryClient.setQueryData(DASHBOARD_QUERY_KEYS.role(roleId), data);
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.viewer,
      });
    },
  });
}

/** Date-bucketed trend aggregate for chart widgets. */
export function useTrend(
  source: TrendSource,
  params: TrendParams | PreInvoiceTrendParams | undefined,
  enabled = true
) {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.trend(source, params),
    queryFn: () => {
      if (source === "leads") {
        return dashboardService.getLeadsTrend(params);
      }
      if (source === "production_batches") {
        return dashboardService.getProductionBatchesTrend(params);
      }
      return dashboardService.getPreInvoicesTrend(
        params as PreInvoiceTrendParams
      );
    },
    enabled,
  });
}