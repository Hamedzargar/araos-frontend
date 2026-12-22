import { LeadCategoriesSection } from "@/features/leads/components/lead-categories-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function LeadCategoriesPage() {
  return (
    <PermissionGuard permission="marketing.settings.view">
      <LeadCategoriesSection />
    </PermissionGuard>
  );
}
