import { redirect } from "next/navigation";

export default function ProductSettingsPage() {
  redirect("/dashboard/products/settings/categories");
}