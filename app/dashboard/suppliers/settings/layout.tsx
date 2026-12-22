import { SettingsTabs } from "@/components/settings-tabs";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

const tabs = [
  { label: "حوزه‌های کاری", href: "/dashboard/suppliers/settings/work-areas" },
  { label: "دسته‌بندی‌ها", href: "/dashboard/suppliers/settings/categories" },
];

export default function SupplierSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PermissionGuard permission="supply.settings.view">
      <SettingsTabs tabs={tabs}>{children}</SettingsTabs>
    </PermissionGuard>
  );
}
