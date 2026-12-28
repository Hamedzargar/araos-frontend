import { redirect } from "next/navigation";

export default function NotificationSettingsRoute() {
  redirect("/dashboard/settings?tab=notifications");
}
