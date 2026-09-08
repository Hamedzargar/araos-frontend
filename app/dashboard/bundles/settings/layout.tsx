import { SettingsTabs } from "@/components/settings-tabs";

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
  return <SettingsTabs tabs={tabs}>{children}</SettingsTabs>;
}