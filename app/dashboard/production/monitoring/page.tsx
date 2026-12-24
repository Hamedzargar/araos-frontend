import { ProductionMonitoringPage } from "@/features/production-monitoring/components/production-monitoring-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function ProductionMonitoringRoute() {
  return (
    <PermissionGuard
      permission={["production.monitoring.view", "production.operations.view"]}
    >
      <ProductionMonitoringPage />
    </PermissionGuard>
  );
}
