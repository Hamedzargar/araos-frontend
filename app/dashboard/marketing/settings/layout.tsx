import { SettingsTabs } from "@/components/settings-tabs";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

const tabs = [
  {
    label: "گزینه‌های لید",
    href: "/dashboard/marketing/settings/lead-options",
  },
  {
    label: "لید اسکورینگ",
    href: "/dashboard/marketing/settings/scoring",
  },
];

export default function MarketingSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PermissionGuard permission="marketing.settings.view">
      <SettingsTabs tabs={tabs}>{children}</SettingsTabs>
    </PermissionGuard>
  );
}
