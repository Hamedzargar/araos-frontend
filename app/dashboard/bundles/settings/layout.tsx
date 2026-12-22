import { SettingsTabs } from "@/components/settings-tabs";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

const tabs = [
  { label: "دسته‌بندی‌ها", href: "/dashboard/bundles/settings/categories" },
  { label: "برچسب‌ها", href: "/dashboard/bundles/settings/tags" },
  { label: "نشان‌ها", href: "/dashboard/bundles/settings/badges" },
];

export default function BundleSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PermissionGuard permission="bundles.settings.view">
      <SettingsTabs tabs={tabs}>{children}</SettingsTabs>
    </PermissionGuard>
  );
}