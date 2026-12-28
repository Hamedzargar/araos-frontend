"use client";

import { useParams } from "next/navigation";
import { ChartDetail } from "@/features/dashboard/components/chart-detail";

export default function DashboardInsightPage() {
  const params = useParams<{ widgetKey: string }>();
  const widgetKey = decodeURIComponent(params.widgetKey ?? "");
  if (!widgetKey) return null;
  return <ChartDetail widgetKey={widgetKey} />;
}