import { redirect } from "next/navigation";

export default async function LeadAssessmentRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/dashboard/marketing/input-requests/${id}`);
}
