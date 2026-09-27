import { SettingsTabs } from "@/components/settings-tabs";

const tabs = [
  { label: "دسته‌بندی‌ها", href: "/dashboard/products/settings/categories" },
  { label: "برچسب‌ها", href: "/dashboard/products/settings/tags" },
  { label: "برندها", href: "/dashboard/products/settings/product-brands" },
  { label: "نشان‌ها", href: "/dashboard/products/settings/badges" },
  { label: "واحدهای اندازه‌گیری", href: "/dashboard/products/settings/uom" },
  { label: "رنگ‌ها", href: "/dashboard/products/settings/colors" },
];

export default function ProductSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SettingsTabs tabs={tabs}>{children}</SettingsTabs>;
}