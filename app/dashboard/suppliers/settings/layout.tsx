import { SettingsTabs } from "@/components/settings-tabs";

const tabs = [
  { label: "حوزه‌های کاری", href: "/dashboard/suppliers/settings/work-areas" },
];

export default function SupplierSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SettingsTabs tabs={tabs}>{children}</SettingsTabs>;
}
