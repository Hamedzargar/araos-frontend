import { redirect } from "next/navigation";

export default function RejectionReasonsRoute() {
  redirect("/dashboard/settings?tab=rejection-reasons");
}
