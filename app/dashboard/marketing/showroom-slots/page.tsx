import { ShowroomSlotSection } from "@/features/showroom-slots/components/showroom-slot-section";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function ShowroomSlotsPage() {
  return (
    <PermissionGuard permission="marketing.showroom-slots.view">
      <ShowroomSlotSection />
    </PermissionGuard>
  );
}
