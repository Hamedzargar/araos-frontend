import { SettingsTabs } from "@/components/settings-tabs";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

const tabs = [
  { label: "دسته‌بندی‌ها", href: "/dashboard/products/settings/categories" },
  { label: "برندها", href: "/dashboard/products/settings/product-brands" },
  { label: "واحدهای اندازه‌گیری", href: "/dashboard/products/settings/uom" },
  { label: "رنگ‌ها", href: "/dashboard/products/settings/colors" },
];

export default function ProductSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PermissionGuard permission="products.settings.view">
      <SettingsTabs tabs={tabs}>{children}</SettingsTabs>
    </PermissionGuard>
  );
}