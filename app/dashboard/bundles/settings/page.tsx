import { redirect } from "next/navigation";

export default function BundleSettingsPage() {
  redirect("/dashboard/bundles/settings/categories");
}