"use client";

// features/dashboard/hooks/use-widget-data.ts
import { useQuery } from "@tanstack/react-query";
import { getWidgetData } from "../services/widget-data.service";

export function useWidgetData(key: string, enabled = true) {
  return useQuery({
    queryKey: ["dashboard", "widget-data", key],
    queryFn: () => getWidgetData(key),
    enabled,
    staleTime: 1000 * 60,
  });
}